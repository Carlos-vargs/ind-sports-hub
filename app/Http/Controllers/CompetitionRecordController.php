<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompetitionRecordRequest;
use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionExpense;
use App\Models\CompetitionParticipant;
use App\Models\CompetitionResult;
use App\Models\CompetitionTrial;
use App\Models\FederationPerson;
use App\Services\CompetitionRecords;
use App\Services\EventExpenseFunding;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class CompetitionRecordController extends Controller
{
    public function person(CompetitionRecordRequest $request, Competition $competition, ?FederationPerson $person = null)
    {
        abort_if($person && $person->federation_id !== $competition->federation_id, 404);

        return $this->save($request, $competition, $person ?? new FederationPerson, [...$request->validated(), 'federation_id' => $competition->federation_id], 'person');
    }

    public function participant(CompetitionRecordRequest $request, Competition $competition, ?CompetitionParticipant $participant = null)
    {
        $this->owns($participant, $competition->id, 'competition_id');
        $data = $request->validated();
        $identity = filled($data['athlete_id'] ?? null) ? Athlete::findOrFail($data['athlete_id']) : FederationPerson::findOrFail($data['person_id']);
        $name = $identity instanceof Athlete ? $identity->first_name.' '.$identity->last_name : $identity->name;
        $data = [...$data, 'competition_id' => $competition->id, 'name' => $participant?->name ?? $name,
            'affiliation' => $participant?->affiliation ?? ($identity instanceof Athlete ? $competition->federation->acronym : $identity->affiliation)];
        if ($identity instanceof Athlete) {
            $data['role'] = 'Atleta';
        }

        return $this->save($request, $competition, $participant ?? new CompetitionParticipant, $data, 'participant');
    }

    public function trial(CompetitionRecordRequest $request, Competition $competition, ?CompetitionTrial $trial = null)
    {
        $this->owns($trial, $competition->id, 'competition_id');
        if ($trial && $trial->entries()->exists()) {
            abort_unless($trial->participation_kind === $request->input('participation_kind'), 422, 'La prueba ya tiene participaciones; no puede cambiar de individual a colectiva.');
        }

        return $this->save($request, $competition, $trial ?? new CompetitionTrial, [...$request->validated(), 'competition_id' => $competition->id], 'trial');
    }

    public function entry(CompetitionRecordRequest $request, Competition $competition, ?CompetitionEntry $entry = null)
    {
        if ($entry) {
            abort_unless($entry->trial->competition_id === $competition->id, 404);
            abort_if($entry->results()->exists(), 422, 'Una nómina con resultados ya registrados no puede reemplazarse.');
        }
        DB::transaction(function () use ($request, $competition, $entry) {
            $competition->newQuery()->whereKey($competition->id)->lockForUpdate()->firstOrFail();
            $this->validateLocked($request);
            abort_if($entry && $entry->results()->exists(), 422, 'Una nómina con resultados no puede reemplazarse.');
            $entry ??= new CompetitionEntry;
            $before = $entry->exists ? [...$entry->toArray(), 'members' => $entry->members->toArray()] : null;
            $entry->fill(Arr::except($request->validated(), 'participant_ids'))->save();
            $entry->members()->delete();
            foreach ($competition->participants()->whereIn('id', $request->input('participant_ids'))->get() as $participant) {
                $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => $participant->name]);
            }
            app(CompetitionRecords::class)->audit($competition, $request->user()->id, 'entry', $before, [...$entry->toArray(), 'members' => $entry->members()->get()->toArray()]);
        });

        return back()->with('status', 'entry-saved');
    }

    public function result(CompetitionRecordRequest $request, Competition $competition, ?CompetitionResult $result = null)
    {
        abort_if($result && $result->entry->trial->competition_id !== $competition->id, 404);
        if ($result) {
            abort_unless($result->competition_entry_id === $request->integer('competition_entry_id'), 422, 'La participación de un resultado registrado no puede cambiar.');
        }

        return $this->save($request, $competition, $result ?? new CompetitionResult, [...$request->validated(), 'recorded_by' => $request->user()->id], 'result');
    }

    public function expense(CompetitionRecordRequest $request, Competition $competition, ?CompetitionExpense $expense = null)
    {
        $this->owns($expense, $competition->id, 'competition_id');

        $row = [...$request->validated(), ...($expense ? ['id' => $expense->id] : [])];
        $summary = app(EventExpenseFunding::class)->run($competition, $request->user()->id, $request->input('request_key') ?? (string) Str::uuid(), [$row]);

        return back()->with('status', 'expense-saved')->with('expenseSummary', $summary);
    }

    public function reconcile(Request $request, Competition $competition, CompetitionResult $result)
    {
        abort_unless($request->user()->can('athletes.update'), 403);
        abort_unless($result->entry->trial->competition_id === $competition->id, 404);
        $data = $request->validate(['performance_id' => ['required', 'integer', 'exists:athlete_performances,id']]);
        $performance = AthletePerformance::findOrFail($data['performance_id']);
        abort_unless($performance->federation_id === $competition->federation_id && $performance->year === $competition->calendar_year, 422);
        abort_unless($result->entry->members()->whereHas('participant', fn ($q) => $q->where('athlete_id', $performance->athlete_id))->exists(), 422);
        abort_if($result->recognizedParticipant && $result->recognizedParticipant->athlete_id !== $performance->athlete_id, 422);
        DB::transaction(function () use ($performance, $result, $request, $competition) {
            $before = $performance->only('competition_result_id');
            $performance->update(['competition_result_id' => $result->id]);
            app(CompetitionRecords::class)->audit($competition, $request->user()->id, 'reconcile', $before, ['performance_id' => $performance->id, 'competition_result_id' => $result->id], 'Vinculación explícita de declaración previa');
        });

        return back()->with('status', 'result-reconciled');
    }

    private function validateLocked(CompetitionRecordRequest $request): void
    {
        $validator = Validator::make($request->all(), $request->rules());
        foreach ($request->after() as $check) {
            $validator->after($check);
        }
        $validator->validate();
    }

    private function owns($model, int $id, string $key): void
    {
        abort_if($model && $id !== $model->$key, 404);
    }

    private function save(CompetitionRecordRequest $request, Competition $competition, $record, array $data, string $action)
    {
        DB::transaction(function () use ($request, $competition, $record, $data, $action) {
            $competition->newQuery()->whereKey($competition->id)->lockForUpdate()->firstOrFail();
            $this->validateLocked($request);
            $before = $record->exists ? $record->toArray() : null;
            $record->fill($data)->save();
            app(CompetitionRecords::class)->audit($competition, $request->user()->id, $action, $before, $record->toArray());
        });

        return back()->with('status', $action.'-saved');
    }
}
