<?php

namespace App\Http\Controllers;

use App\Http\Requests\BulkCompetitionParticipationRequest;
use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionTrial;
use App\Models\FederationPerson;
use App\Services\CompetitionRecords;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CompetitionParticipationController extends Controller
{
    private function filters(Request $request, Competition $competition): array
    {
        return $request->validate([
            'q' => ['nullable', 'string', 'max:100'], 'page' => ['nullable', 'integer', 'min:1'],
            'category_id' => ['nullable', 'integer', Rule::exists('sports_categories', 'id')->where('federation_id', $competition->federation_id)],
            'team_id' => ['nullable', 'integer', Rule::exists('national_teams', 'id')->where('federation_id', $competition->federation_id)],
            'status' => ['nullable', Rule::in(['available', 'called', 'participated', 'withdrawn'])],
            'kind' => ['nullable', Rule::in(['individual', 'team'])],
        ]);
    }

    public function candidates(Request $request, Competition $competition)
    {
        $filters = $this->filters($request, $competition);
        $query = Athlete::where('federation_id', $competition->federation_id)->with('categoryRecord:id,name');
        if ($q = $filters['q'] ?? null) {
            $query->whereRaw("LOWER(first_name || ' ' || last_name) LIKE ?", ['%'.mb_strtolower($q).'%']);
        }
        $query->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id));
        $query->when($filters['team_id'] ?? null, fn ($q, $id) => $q->whereHas('memberships', fn ($m) => $m->where('national_team_id', $id)->whereNull('left_on')));
        if ($status = $filters['status'] ?? null) {
            $ids = $competition->participants()->whereNotNull('athlete_id')->when($status !== 'available', fn ($q) => $q->where('status', $status))->select('athlete_id');
            $status === 'available' ? $query->whereNotIn('id', $ids) : $query->whereIn('id', $ids);
        }
        $page = $query->orderBy('first_name')->orderBy('last_name')->orderBy('id')->paginate(12, ['id', 'first_name', 'last_name', 'category_id']);
        $participants = $competition->participants()->whereIn('athlete_id', $page->pluck('id'))->get()->keyBy('athlete_id');
        $entries = CompetitionEntry::whereHas('trial', fn ($q) => $q->where('competition_id', $competition->id))->whereHas('members.participant', fn ($q) => $q->whereIn('athlete_id', $page->pluck('id')))->with('members.participant')->get();

        return response()->json($page->through(function ($athlete) use ($participants, $entries) {
            $participant = $participants->get($athlete->id);

            return ['id' => $athlete->id, 'name' => $athlete->first_name.' '.$athlete->last_name, 'category_id' => $athlete->category_id,
                'category' => $athlete->categoryRecord?->name, 'participant_id' => $participant?->id, 'status' => $participant?->status ?? 'available',
                'trial_ids' => $entries->filter(fn ($entry) => $entry->members->contains(fn ($m) => $m->participant->athlete_id === $athlete->id))->pluck('competition_trial_id')->unique()->values()];
        }));
    }

    public function participants(Request $request, Competition $competition)
    {
        $f = $this->filters($request, $competition);
        $query = $competition->participants()->with('athlete.categoryRecord:id,name')
            ->when($f['q'] ?? null, fn ($q, $text) => $q->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($text).'%']))
            ->when($f['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($f['category_id'] ?? null, fn ($q, $id) => $q->whereHas('athlete', fn ($a) => $a->where('category_id', $id)));

        return response()->json($query->orderBy('name')->orderBy('id')->paginate(12)->through(fn ($p) => [...$p->only('id', 'name', 'affiliation', 'role', 'status', 'athlete_id', 'person_id'), 'category' => $p->athlete?->categoryRecord?->name]));
    }

    public function people(Request $request, Competition $competition)
    {
        $f = $this->filters($request, $competition);

        return response()->json(FederationPerson::where('federation_id', $competition->federation_id)->when($f['q'] ?? null, fn ($q, $text) => $q->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($text).'%']))->orderBy('name')->orderBy('id')->paginate(12, ['id', 'name', 'role', 'affiliation', 'user_id']));
    }

    public function trials(Request $request, Competition $competition)
    {
        $f = $this->filters($request, $competition);

        return response()->json($competition->trials()->with(['category:id,name', 'modality:id,name'])->withCount(['entries', 'entries as results_count' => fn ($q) => $q->join('competition_results', 'competition_results.competition_entry_id', '=', 'competition_entries.id')])
            ->when($f['q'] ?? null, fn ($q, $text) => $q->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower($text).'%']))
            ->when($f['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->when($f['kind'] ?? null, fn ($q, $kind) => $q->where('participation_kind', $kind))
            ->orderBy('name')->orderBy('id')->paginate(12));
    }

    public function trial(Request $request, Competition $competition, CompetitionTrial $trial)
    {
        abort_unless($trial->competition_id === $competition->id, 404);
        $request->validate(['page' => ['nullable', 'integer', 'min:1']]);

        return response()->json(['trial' => $trial->load(['category:id,name', 'modality:id,name']),
            'entries' => $trial->entries()->with(['members.participant', 'results' => fn ($q) => $q->where('is_final', true)])->withCount('results')->orderBy('name')->orderBy('id')->paginate(12)]);
    }

    public function entry(Request $request, Competition $competition, CompetitionEntry $entry)
    {
        abort_unless($entry->trial->competition_id === $competition->id, 404);
        $request->validate(['page' => ['nullable', 'integer', 'min:1']]);
        $entry->load('members.participant');
        $athleteIds = $entry->members->pluck('participant.athlete_id');

        return response()->json(['entry' => $entry, 'results' => $entry->results()->orderBy('id')->paginate(12),
            'legacyPerformances' => $request->user()->can('athletes.update') ? AthletePerformance::where('federation_id', $competition->federation_id)->where('year', $competition->calendar_year)->whereIn('athlete_id', $athleteIds)->whereNull('competition_result_id')->with('athlete:id,first_name,last_name')->get(['id', 'athlete_id', 'achievements', 'results']) : []]);
    }

    public function bulk(BulkCompetitionParticipationRequest $request, Competition $competition)
    {
        $summary = DB::transaction(function () use ($request, $competition) {
            Competition::whereKey($competition->id)->lockForUpdate()->firstOrFail();
            $data = $request->validated();
            $fingerprint = hash('sha256', json_encode($data));
            $previous = $competition->changes()->where('action', 'bulk-participation')->where('after->request_key', $data['request_key'])->first();
            if ($previous) {
                if ($previous->after['fingerprint'] !== $fingerprint) {
                    throw ValidationException::withMessages(['athlete_ids' => 'Este envío ya fue procesado con otra selección.']);
                }

                return $previous->after['summary'];
            }
            $validator = Validator::make($request->all(), $request->rules());
            foreach ($request->after() as $check) {
                $validator->after($check);
            }
            $validator->validate();
            $counts = ['participants_created' => 0, 'participants_omitted' => 0, 'entries_created' => 0, 'entries_omitted' => 0];
            $participants = [];
            foreach (Athlete::whereIn('id', $data['athlete_ids'])->get() as $athlete) {
                $p = $competition->participants()->firstOrCreate(['athlete_id' => $athlete->id], ['name' => $athlete->first_name.' '.$athlete->last_name, 'affiliation' => $competition->federation->acronym, 'role' => 'Atleta', 'status' => 'called']);
                $counts[$p->wasRecentlyCreated ? 'participants_created' : 'participants_omitted']++;
                $participants[$athlete->id] = $p;
            }
            foreach ($data['assignments'] as $row) {
                foreach ($row['athlete_ids'] as $athleteId) {
                    $p = $participants[$athleteId];
                    $exists = CompetitionEntry::where('competition_trial_id', $row['trial_id'])->whereHas('members', fn ($q) => $q->where('competition_participant_id', $p->id))->exists();
                    if ($exists) {
                        $counts['entries_omitted']++;

                        continue;
                    }
                    $entry = CompetitionEntry::create(['competition_trial_id' => $row['trial_id'], 'name' => $p->name]);
                    $entry->members()->create(['competition_participant_id' => $p->id, 'name' => $p->name]);
                    $counts['entries_created']++;
                }
            }
            foreach ($data['teams'] as $row) {
                if (CompetitionEntry::where('competition_trial_id', $row['trial_id'])->where('name', trim($row['name']))->exists()) {
                    $counts['entries_omitted']++;

                    continue;
                }
                $entry = CompetitionEntry::create(['competition_trial_id' => $row['trial_id'], 'name' => trim($row['name']), 'national_team_id' => $row['national_team_id'] ?? null]);
                foreach ($row['athlete_ids'] as $id) {
                    $entry->members()->create(['competition_participant_id' => $participants[$id]->id, 'name' => $participants[$id]->name]);
                }
                $counts['entries_created']++;
            }
            app(CompetitionRecords::class)->audit($competition, $request->user()->id, 'bulk-participation', null, ['request_key' => $data['request_key'], 'fingerprint' => $fingerprint, 'summary' => $counts, 'athlete_ids' => $data['athlete_ids'], 'assignments' => $data['assignments'], 'teams' => $data['teams']], 'Convocatoria e inscripción por lote');

            return $counts;
        });

        return back()->with('bulkSummary', $summary);
    }
}
