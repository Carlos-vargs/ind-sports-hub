<?php

namespace App\Http\Controllers;

use App\Http\Requests\NationalTeamBulkMembershipRequest;
use App\Http\Requests\NationalTeamMembershipRequest;
use App\Http\Requests\NationalTeamRequest;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\NationalTeamMembership;
use App\Models\SportsModality;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class NationalTeamController extends Controller
{
    public function index(Request $request, Federation $federation)
    {
        return to_route('federations.show', [$federation, 'tab' => 'teams']);
    }

    public function members(Request $request, Federation $federation, NationalTeam $team)
    {
        $this->owns($federation, $team);
        $filters = $request->validate(['q' => ['nullable', 'string', 'max:100'], 'status' => ['nullable', Rule::in(['open', 'closed'])], 'page' => ['nullable', 'integer', 'min:1']]);
        $query = $team->memberships()->with('athlete.categoryRecord:id,name');
        if ($name = $filters['q'] ?? null) {
            $query->whereHas('athlete', fn ($q) => $q->whereRaw("LOWER(first_name || ' ' || last_name) LIKE ?", ['%'.mb_strtolower($name).'%']));
        }
        if ($status = $filters['status'] ?? null) {
            $status === 'open' ? $query->whereNull('left_on') : $query->whereNotNull('left_on');
        }

        return response()->json($query->orderByRaw('CASE WHEN left_on IS NULL THEN 0 ELSE 1 END')->orderBy('id')->paginate(12)->through(fn ($membership) => [
            ...Arr::only($membership->attributesToArray(), ['id', 'athlete_id', 'joined_on', 'left_on', 'notes']),
            'athlete' => [...$membership->athlete->only('id', 'first_name', 'last_name'), 'category' => $membership->athlete->categoryRecord?->name],
        ]));
    }

    public function candidates(Request $request, Federation $federation, NationalTeam $team)
    {
        $this->owns($federation, $team);
        $filters = $request->validate(['q' => ['nullable', 'string', 'max:100'], 'page' => ['nullable', 'integer', 'min:1'], 'category_id' => ['nullable', 'integer', Rule::exists('sports_categories', 'id')->where('federation_id', $federation->id)]]);
        $query = $federation->athletes()->with('categoryRecord:id,name');
        if ($name = $filters['q'] ?? null) {
            $query->whereRaw("LOWER(first_name || ' ' || last_name) LIKE ?", ['%'.mb_strtolower($name).'%']);
        }
        $page = $query->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))->orderBy('first_name')->orderBy('last_name')->orderBy('id')->paginate(12, ['id', 'first_name', 'last_name', 'category_id']);
        $members = $team->memberships()->whereNull('left_on')->whereIn('athlete_id', $page->pluck('id'))->pluck('id', 'athlete_id');

        return response()->json($page->through(fn ($athlete) => [
            ...$athlete->only('id', 'first_name', 'last_name'), 'category' => $athlete->categoryRecord?->name, 'active_membership_id' => $members->get($athlete->id),
        ]));
    }

    public function store(NationalTeamRequest $request, Federation $federation)
    {
        NationalTeam::create([...$request->validated(), 'federation_id' => $federation->id]);

        return back()->with('status', 'team-saved');
    }

    public function update(NationalTeamRequest $request, Federation $federation, NationalTeam $team)
    {
        $this->owns($federation, $team);
        $team->update($request->validated());

        return back()->with('status', 'team-saved');
    }

    public function member(NationalTeamMembershipRequest $request, Federation $federation, NationalTeam $team)
    {
        $this->owns($federation, $team);
        DB::transaction(function () use ($request, $team) {
            $team->newQuery()->whereKey($team->id)->lockForUpdate()->firstOrFail();
            $validator = Validator::make($request->all(), $request->rules());
            foreach ($request->after() as $check) {
                $validator->after($check);
            }
            $validator->validate();
            $team->memberships()->create($request->validated());
        });

        return back()->with('status', 'member-saved');
    }

    public function bulkMembers(NationalTeamBulkMembershipRequest $request, Federation $federation, NationalTeam $team)
    {
        $this->owns($federation, $team);
        $summary = DB::transaction(function () use ($request, $team) {
            $team->newQuery()->whereKey($team->id)->lockForUpdate()->firstOrFail();
            $data = Validator::make($request->all(), $request->rules())->validate();
            $existing = $team->memberships()->whereNull('left_on')->whereIn('athlete_id', $data['athlete_ids'])->pluck('athlete_id')->map(fn ($id) => (int) $id)->all();
            $created = 0;
            foreach ($data['athlete_ids'] as $id) {
                if (in_array((int) $id, $existing, true)) {
                    continue;
                }
                $team->memberships()->create(['athlete_id' => $id, 'joined_on' => $data['joined_on'] ?? null, 'notes' => $data['notes'] ?? null]);
                $created++;
            }

            return ['created' => $created, 'omitted' => count($existing)];
        });

        return back()->with('status', 'members-saved')->with('membership_summary', $summary);
    }

    public function updateMember(NationalTeamMembershipRequest $request, Federation $federation, NationalTeam $team, NationalTeamMembership $membership)
    {
        $this->owns($federation, $team);
        abort_unless($membership->national_team_id === $team->id, 404);
        $membership->update($request->validated());

        return back()->with('status', 'member-saved');
    }

    public function modality(Request $request, Federation $federation)
    {
        abort_unless($request->user()->can('competitions.update') || $request->user()->can('athletes.update'), 403);
        $data = $request->validate(['name' => ['required', 'string', 'max:255']]);
        SportsModality::firstOrCreate(['federation_id' => $federation->id, 'name' => trim($data['name'])]);

        return back()->with('status', 'modality-saved');
    }

    private function owns(Federation $federation, NationalTeam $team): void
    {
        abort_unless($team->federation_id === $federation->id, 404);
    }
}
