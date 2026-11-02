<?php

namespace App\Http\Controllers;

use App\Http\Requests\FederationMediaUpdateRequest;
use App\Http\Requests\FederationProfileUpdateRequest;
use App\Http\Requests\FederationStoreRequest;
use App\Http\Requests\FederationUpdateRequest;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\SportsCategoryBase;
use App\Models\SportsDocument;
use App\Models\SportsModality;
use App\Services\AthletePoints;
use App\Services\SportsDocuments;
use App\Support\FederationAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class FederationController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if (! $user->can('federations.access-all')) {
            $assigned = $user->federations()->limit(2)->get(['federations.id']);
            if ($assigned->count() === 1) {
                return redirect()->route('federations.show', $assigned->first());
            }
        }

        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'classification' => ['nullable', Rule::in(['olympic', 'non_olympic', 'unclassified'])],
        ]);
        $filters = [
            'q' => trim($validated['q'] ?? ''),
            'classification' => $validated['classification'] ?? null,
        ];
        $query = FederationAccess::constrain(Federation::query(), $user, 'id');
        if ($filters['q'] !== '') {
            $literal = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($filters['q']));
            $query->where(function ($query) use ($literal) {
                foreach (['name', 'acronym', 'headquarters', 'description'] as $column) {
                    $query->orWhereRaw("LOWER({$column}) LIKE ? ESCAPE '!'", ['%'.$literal.'%']);
                }
            });
        }
        if ($filters['classification'] === 'unclassified') {
            $query->whereNull('is_olympic');
        } elseif ($filters['classification'] !== null) {
            $query->where('is_olympic', $filters['classification'] === 'olympic');
        }
        $federations = $query->orderBy('name')
            ->get(['id', 'name', 'acronym', 'headquarters', 'description', 'logo_path', 'is_olympic']);

        return Inertia::render('Federations/Index', [
            'filters' => $filters,
            'federationCounts' => [
                'total' => $federations->count(),
                'olympic' => $federations->filter(fn ($federation) => $federation->is_olympic === true)->count(),
                'non_olympic' => $federations->filter(fn ($federation) => $federation->is_olympic === false)->count(),
                'unclassified' => $federations->filter(fn ($federation) => $federation->is_olympic === null)->count(),
            ],
            'federations' => $federations->map(fn (Federation $federation): array => [
                'id' => $federation->id,
                'name' => $federation->name,
                'acronym' => $federation->acronym,
                'headquarters' => $federation->headquarters,
                'description' => $federation->description,
                'logo_url' => $this->mediaUrl($federation->logo_path),
                'is_olympic' => $federation->is_olympic,
            ]),
            'canCreateFederation' => $user->can('federations.create'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Federations/Create', ['documentTypes' => SportsDocument::FEDERATION_TYPES]);
    }

    public function store(FederationStoreRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $federation = app(SportsDocuments::class)->save(function () use ($data) {
            $federation = Federation::query()->create(Arr::except($data, ['documents', 'report']));

            return $federation;
        }, $request->file('documents', []), $request->user()->id);

        return redirect()
            ->route('federations.show', $federation)
            ->with('status', 'federation-created');
    }

    public function edit(Federation $federation): Response
    {
        $federation->load(['documents']);

        return Inertia::render('Federations/Edit', [
            'federation' => $federation->only([
                'id',
                'name',
                'acronym',
                'headquarters',
                'description',
                'is_olympic',
            ]) + [
                'documents' => app(SportsDocuments::class)->payload($federation),
            ],
            'documentTypes' => SportsDocument::FEDERATION_TYPES,
        ]);
    }

    public function update(
        FederationUpdateRequest $request,
        Federation $federation,
    ): RedirectResponse {
        $data = $request->validated();
        app(SportsDocuments::class)->save(function () use ($data, $federation) {
            $federation->update(Arr::except($data, ['documents', 'report']));

            return $federation;
        }, $request->file('documents', []), $request->user()->id);

        return redirect()
            ->route('federations.show', $federation)
            ->with('status', 'federation-updated');
    }

    public function show(Federation $federation): Response
    {
        $federation->loadCount([
            'athletes as active_athletes_count' => fn ($query) => $query->where('status', 'active'),
            'activities',
        ]);

        $tab = request()->validate(['tab' => ['nullable', Rule::in(['athletes', 'teams', 'catalogs'])]])['tab'] ?? 'athletes';

        return Inertia::render('Federations/Show', [
            'activeTab' => $tab,
            'teamPanel' => $tab === 'teams' ? [
                'teams' => NationalTeam::where('federation_id', $federation->id)->with(['category', 'modality'])->withCount(['memberships', 'memberships as open_memberships_count' => fn ($q) => $q->whereNull('left_on')])->orderBy('name')->get(),
                'categories' => SportsCategory::options($federation),
                'modalities' => SportsModality::where('federation_id', $federation->id)->orderBy('name')->get(['id', 'name', 'is_active']),
                'canManage' => request()->user()->can('athletes.update'),
            ] : null,
            'catalogPanel' => $tab === 'catalogs' ? [
                'categories' => SportsCategoryBase::where('federation_id', $federation->id)->with('types')->orderBy('discipline')->orderBy('name')->get(),
                'modalities' => SportsModality::where('federation_id', $federation->id)->orderBy('name')->get(),
                'canManageCategories' => request()->user()->can('athletes.create') || request()->user()->can('athletes.update'),
                'canManageModalities' => request()->user()->can('athletes.update') || request()->user()->can('competitions.update'),
            ] : null,

            'federation' => [
                'id' => $federation->id,
                'name' => $federation->name,
                'acronym' => $federation->acronym,
                'headquarters' => $federation->headquarters,
                'description' => $federation->description,
                'social_links' => $this->safeSocialLinks($federation->social_links ?? []),
                'logo_url' => $this->mediaUrl($federation->logo_path),
                'cover_image_url' => $this->mediaUrl($federation->cover_image_path),
                'active_athletes_count' => $federation->active_athletes_count,
                'activities_count' => $federation->activities_count,
            ],
            'athletesPage' => $tab === 'athletes' && request()->user()->can('athletes.view') ? $this->activeAthletesPage($federation, 1) : ['data' => [], 'next_page_url' => null, 'total' => 0],
            'athleteFilters' => [
                'disciplines' => $federation->athletes()
                    ->where('status', 'active')
                    ->whereNotNull('discipline')
                    ->where('discipline', '!=', '')
                    ->distinct()
                    ->orderBy('discipline')
                    ->pluck('discipline')
                    ->values(),
                'categories' => $federation->athletes()
                    ->where('status', 'active')
                    ->whereNotNull('category')
                    ->where('category', '!=', '')
                    ->distinct()
                    ->orderBy('category')
                    ->pluck('category')
                    ->values(),
            ],
            'canUpdateFederation' => request()->user()->can('federations.update'),
            'canCreateAthlete' => request()->user()->can('athletes.create'),
            'canUpdateAthlete' => request()->user()->can('athletes.update'),
            'canViewAthlete' => request()->user()->can('athletes.view'),
            'canViewCompetitions' => request()->user()->can('competitions.view'),
            'canManageBankAccounts' => request()->user()->can('federations.update') && (request()->user()->can('budget.view-all') || request()->user()->federations()->whereKey($federation->id)->exists()),
            'canViewAnnualReport' => request()->user()->can('reports.view-all') || request()->user()->federations()->whereKey($federation->id)->exists(),
        ]);
    }

    public function activeAthletes(Request $request, Federation $federation): JsonResponse
    {
        abort_unless($request->user()->can('athletes.view'), 403);
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'discipline' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        return response()->json(
            $this->activeAthletesPage(
                $federation,
                max(1, $request->integer('page', 1)),
                [
                    'search' => trim((string) ($validated['search'] ?? '')),
                    'discipline' => $validated['discipline'] ?? null,
                    'category' => $validated['category'] ?? null,
                ],
            ),
        );
    }

    public function updateMedia(
        FederationMediaUpdateRequest $request,
        Federation $federation,
    ): RedirectResponse {
        $disk = (string) config('federations.media_disk', 'public');

        foreach ([
            'logo_image' => 'logo_path',
            'cover_image' => 'cover_image_path',
        ] as $input => $attribute) {
            if (! $request->hasFile($input)) {
                continue;
            }

            $previousPath = $federation->{$attribute};
            $newPath = $request->file($input)->store(
                "federations/{$federation->id}",
                $disk,
            );

            if (! is_string($newPath)) {
                throw new RuntimeException('The federation image could not be stored.');
            }

            $federation->{$attribute} = $newPath;
            $federation->save();

            if ($previousPath) {
                Storage::disk($disk)->delete($previousPath);
            }
        }

        return back()->with('status', 'federation-media-updated');
    }

    public function updateProfile(
        FederationProfileUpdateRequest $request,
        Federation $federation,
    ): RedirectResponse {
        $federation->update([
            'social_links' => collect($request->validated('social_links'))
                ->filter(fn (?string $url): bool => filled($url))
                ->all(),
        ]);

        return back()->with('status', 'federation-profile-updated');
    }

    /**
     * @param  array{search?: ?string, discipline?: ?string, category?: ?string}  $filters
     * @return array{data: array<int, array<string, mixed>>, next_page_url: ?string, total: int}
     */
    private function activeAthletesPage(
        Federation $federation,
        int $page,
        array $filters = [],
    ): array {
        $query = $federation->athletes()->where('status', 'active');

        $search = trim((string) ($filters['search'] ?? ''));

        if ($search !== '') {
            foreach (preg_split('/\s+/', $search) ?: [] as $term) {
                $query->where(function ($query) use ($term): void {
                    $query
                        ->where('first_name', 'like', "%{$term}%")
                        ->orWhere('last_name', 'like', "%{$term}%")
                        ->orWhere('discipline', 'like', "%{$term}%")
                        ->orWhere('category', 'like', "%{$term}%");
                });
            }
        }

        if (filled($filters['discipline'] ?? null)) {
            $query->where('discipline', $filters['discipline']);
        }

        if (filled($filters['category'] ?? null)) {
            $query->where('category', $filters['category']);
        }

        $athletes = $query
            ->orderBy('first_name')
            ->orderBy('last_name')
            ->paginate(15, page: $page);

        $scores = app(AthletePoints::class)->forAthletes($athletes->getCollection());

        $activeFilters = array_filter([
            'search' => $search,
            'discipline' => $filters['discipline'] ?? null,
            'category' => $filters['category'] ?? null,
        ], fn ($value): bool => filled($value));

        return [
            'data' => $athletes->getCollection()
                ->map(fn ($athlete): array => [
                    'id' => $athlete->id,
                    'first_name' => $athlete->first_name,
                    'last_name' => $athlete->last_name,
                    'name' => trim($athlete->first_name.' '.$athlete->last_name),
                    'discipline' => $athlete->discipline,
                    'category' => $athlete->category,
                    'status' => $athlete->status,
                    'profile_image_url' => $this->mediaUrl($athlete->profile_image_path),
                    ...$scores[$athlete->id],
                ])
                ->values()
                ->all(),
            'next_page_url' => $athletes->hasMorePages()
                ? route('federations.athletes.index', [
                    'federation' => $federation,
                    ...$activeFilters,
                    'page' => $athletes->currentPage() + 1,
                ])
                : null,
            'total' => $athletes->total(),
        ];
    }

    private function mediaUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        return Storage::disk((string) config('federations.media_disk', 'public'))
            ->url($path);
    }

    /**
     * @param  array<string, mixed>  $links
     * @return array<string, string>
     */
    private function safeSocialLinks(array $links): array
    {
        return collect($links)
            ->filter(function (mixed $url, string $network): bool {
                if (! in_array($network, ['facebook', 'instagram', 'youtube', 'website'], true)) {
                    return false;
                }

                if (! is_string($url) || ! filter_var($url, FILTER_VALIDATE_URL)) {
                    return false;
                }

                return in_array(parse_url($url, PHP_URL_SCHEME), ['http', 'https'], true);
            })
            ->all();
    }
}
