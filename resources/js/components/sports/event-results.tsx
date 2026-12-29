import { RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { formatCount, formatMark } from '@/lib/display-number';
import { medals, outcomes } from '@/Pages/Competitions/types';
import competitions from '@/routes/competitions';
import { Link } from '@inertiajs/react';

export type EventResultSummary = {
    id: number;
    competition_id: number;
    event: string;
    year: number;
    trial: string;
    category: string | null;
    modality: string | null;
    participation_kind: string;
    entry: string;
    recognized: string | null;
    phase: string;
    attempt: number | null;
    position: number | null;
    mark: string | null;
    unit: string | null;
    is_final: boolean;
    medal: string | null;
    score: string | null;
    opponent_score: string | null;
    opponent: string | null;
    opponent_representation: string | null;
    outcome: string | null;
    notes: string | null;
    members: { name: string; athlete_id: number }[];
};
export default function EventResults({
    results,
    canViewEvents = true,
}: {
    results: EventResultSummary[];
    canViewEvents?: boolean;
}) {
    return (
        <RecordSection title="Resultados individuales y colectivos por evento">
            {results.map((r) => (
                <div key={r.id} className="space-y-2 rounded-lg border p-4">
                    <h3 className="font-semibold">
                        {canViewEvents ? (
                            <Link
                                href={competitions.show.url(r.competition_id)}
                                className="underline underline-offset-4"
                            >
                                {r.event}
                            </Link>
                        ) : (
                            r.event
                        )}{' '}
                        · {r.year}
                    </h3>
                    <p>
                        {r.trial} · {r.category ?? 'Categoría por confirmar'} ·{' '}
                        {r.modality ?? 'Modalidad por confirmar'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">
                            {r.participation_kind === 'team'
                                ? 'Colectivo'
                                : 'Individual'}
                        </Badge>
                        <Badge variant="outline">{r.phase}</Badge>
                        <Badge variant="outline">
                            {r.is_final ? 'Final' : 'Intermedio'}
                        </Badge>
                        {r.medal && <Badge>{medals[r.medal]}</Badge>}
                    </div>
                    <p>
                        {r.entry} · Integrantes:{' '}
                        {r.members.map((m) => m.name).join(' · ')}
                    </p>
                    {r.recognized && (
                        <p>Reconocimiento individual: {r.recognized}</p>
                    )}
                    <p>
                        Posición:{' '}
                        {r.position == null
                            ? 'Sin registrar'
                            : formatCount(r.position)}{' '}
                        · Marca:{' '}
                        {r.mark == null ? 'Sin registrar' : formatMark(r.mark)}{' '}
                        {r.unit}
                        {r.attempt
                            ? ` · Intento ${formatCount(r.attempt)}`
                            : ''}
                    </p>
                    {r.score && (
                        <p>
                            Puntuación: {r.score}
                            {r.opponent_score ? ` – ${r.opponent_score}` : ''}
                        </p>
                    )}
                    {r.opponent && (
                        <p>
                            Rival: {r.opponent} · {r.opponent_representation}
                        </p>
                    )}
                    {r.outcome && <p>{outcomes[r.outcome]}</p>}
                    {r.notes && (
                        <p className="whitespace-pre-wrap">{r.notes}</p>
                    )}
                </div>
            ))}
            {!results.length && (
                <p className="text-muted-foreground text-sm">
                    Sin resultados vinculados a eventos.
                </p>
            )}
        </RecordSection>
    );
}
