import type { AthletePointsData } from '@/components/sports/athlete-points';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatCount } from '@/lib/display-number';
import { CircleDashed, Medal } from 'lucide-react';
import { useId } from 'react';

export default function AthleteRank({
    score_points,
    score_age_known,
}: Pick<AthletePointsData, 'score_points' | 'score_age_known'>) {
    const helpId = useId();
    const rank =
        score_points >= 100
            ? {
                  label: 'Oro',
                  tone: 'border-yellow-400 bg-yellow-100 text-yellow-800 dark:border-yellow-500 dark:bg-yellow-200 dark:text-yellow-950',
              }
            : score_points >= 50
              ? {
                    label: 'Plata',
                    tone: 'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-400 dark:bg-slate-200 dark:text-slate-800',
                }
              : score_points > 0
                ? {
                      label: 'Bronce',
                      tone: 'border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-400 dark:bg-orange-200 dark:text-orange-950',
                  }
                : {
                      label: 'Sin rango',
                      tone: 'border-border bg-muted text-muted-foreground',
                  };
    const Icon = score_points > 0 ? Medal : CircleDashed;
    const ageHelp =
        'Falta completar la edad o fecha de nacimiento. Puntaje sin descuento por edad; no permite clasificar como élite.';

    return (
        <div className="min-w-0">
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        type="button"
                        aria-label={`Rango por puntaje: ${rank.label}, ${formatCount(score_points)} puntos`}
                        aria-describedby={!score_age_known ? helpId : undefined}
                        className="focus-visible:ring-ring flex w-24 flex-col items-center gap-1 rounded-lg text-center focus-visible:ring-2 focus-visible:outline-none"
                    >
                        <span className="text-muted-foreground text-[10px] leading-4">
                            Rango por puntaje
                        </span>
                        <span
                            className={`flex size-12 items-center justify-center rounded-full border-2 ring-2 ring-white/40 ring-inset ${rank.tone}`}
                        >
                            <Icon className="size-6" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-medium">
                            {rank.label}
                        </span>
                        <span className="max-w-full text-sm leading-none font-semibold break-words tabular-nums">
                            {formatCount(score_points)}
                        </span>
                    </button>
                </TooltipTrigger>
                <TooltipContent
                    className="block space-y-1"
                    side="top"
                    sideOffset={6}
                >
                    <p>
                        Sin rango: 0 · Bronce: 1–49 · Plata: 50–99 · Oro: 100 o
                        más puntos.
                    </p>
                    <p>
                        Rangos visuales por puntaje; no representan medallas
                        ganadas. Oro no implica ser atleta élite.
                    </p>
                    {!score_age_known && <p>{ageHelp}</p>}
                </TooltipContent>
            </Tooltip>
            {!score_age_known && (
                <p id={helpId} className="sr-only">
                    {ageHelp}
                </p>
            )}
        </div>
    );
}
