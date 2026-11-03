<?php

namespace App\Services;

use App\Models\Athlete;
use App\Models\Federation;
use App\Support\InstitutionalDate;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AthleteTransfer
{
    public function transfer(int $athleteId, int $originId, int $destinationId, int $actorId, ?string $notes): Athlete
    {
        return DB::transaction(function () use ($athleteId, $originId, $destinationId, $actorId, $notes) {
            $athlete = Athlete::whereKey($athleteId)->lockForUpdate()->firstOrFail();
            if ($athlete->federation_id !== $originId || $originId === $destinationId) {
                throw ValidationException::withMessages(['destination_federation_id' => 'La federación de origen cambió o coincide con el destino. Recarga el expediente.']);
            }
            $destination = Federation::whereKey($destinationId)->firstOrFail();
            if ($athlete->historical_key !== null && Athlete::where('federation_id', $destinationId)->where('historical_key', $athlete->historical_key)->exists()) {
                throw ValidationException::withMessages(['destination_federation_id' => 'Existe un registro con la misma clave histórica en destino. Reconcilia los registros antes de transferir.']);
            }
            $memberships = $athlete->memberships()->whereHas('team', fn ($q) => $q->where('federation_id', $originId))->whereNull('left_on')->lockForUpdate()->get();
            $today = InstitutionalDate::today();
            if ($memberships->contains(fn ($membership) => $membership->joined_on?->gt($today))) {
                throw ValidationException::withMessages(['destination_federation_id' => 'Hay una membresía con ingreso futuro. Corrígela antes de transferir.']);
            }
            foreach ($memberships as $membership) {
                $membership->update(['left_on' => $today->toDateString()]);
            }
            $athlete->seasons()->updateOrCreate(['federation_id' => $originId, 'year' => $today->year], [
                'category_id' => $athlete->category_id, 'status' => 'inactive',
                'is_high_performance' => $athlete->is_high_performance, 'recorded_by' => $actorId,
            ]);
            $athlete->update(['federation_id' => $destinationId, 'category_id' => null, 'category' => null, 'discipline' => $destination->name]);
            app(AthleteHistory::class)->current($athlete, $actorId);
            DB::table('athlete_transfers')->insert([
                'athlete_id' => $athlete->id, 'origin_federation_id' => $originId,
                'destination_federation_id' => $destinationId, 'recorded_by' => $actorId,
                'transferred_on' => $today->toDateString(), 'notes' => $notes,
                'created_at' => now(), 'updated_at' => now(),
            ]);

            return $athlete;
        });
    }
}
