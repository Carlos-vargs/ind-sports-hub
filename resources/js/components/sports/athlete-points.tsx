import { formatCount } from '@/lib/display-number';
import { Medal } from 'lucide-react';

export type AthletePointsData = {
    score_points: number;
    is_elite: boolean;
    score_age_known: boolean;
};

export default function AthletePoints({
    score_points,
    is_elite,
    score_age_known,
}: AthletePointsData) {
    return (
        <div className="flex min-h-5 items-center gap-1.5 text-sm tabular-nums">
            <span>{formatCount(score_points)} puntos</span>
            {is_elite ? (
                <span title="Atleta élite" role="img" aria-label="Atleta élite">
                    <Medal className="text-primary size-4" aria-hidden="true" />
                </span>
            ) : null}
            {!score_age_known ? (
                <span className="sr-only">
                    Falta completar la edad o fecha de nacimiento. Puntaje sin
                    descuento por edad; no permite clasificar como élite.
                </span>
            ) : null}
        </div>
    );
}
