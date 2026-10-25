import InputError from '@/Components/InputError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import routes from '@/routes/competitions/participants/trials';
import participation from '@/routes/competitions/participation';
import { useForm } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import { useId, useState } from 'react';
import {
    LoadState,
    PageData,
    Pager,
    useRemote,
    useSearch,
} from './participation-ui';
import { ConvokedParticipant, ParticipantTrial, Trial } from './types';

export type TrialDraft = {
    original: ParticipantTrial[];
    selected: ParticipantTrial[];
};
export function trialsChanged(draft: TrialDraft) {
    return (
        draft.original.length !== draft.selected.length ||
        draft.original.some(
            (t) => !draft.selected.some((s) => s.trial_id === t.trial_id),
        )
    );
}

export default function ParticipantTrials({
    competition,
    participant,
    draft,
    canUpdate,
    onChange,
    onSaved,
    openResults,
}: {
    competition: number;
    participant: ConvokedParticipant;
    draft?: TrialDraft;
    canUpdate: boolean;
    onChange: (draft?: TrialDraft) => void;
    onSaved: () => void;
    openResults: () => void;
}) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const [page, setPage] = useState(1);
    const searchId = useId();
    const list = useRemote<PageData<Trial>>(
        open ? participation.trials.url(competition) : null,
        { q: useSearch(q), page, kind: 'individual' },
    );
    const form = useForm({
        add_trial_ids: [] as number[],
        remove_trial_ids: [] as number[],
    });
    const original =
        draft?.original ??
        participant.entries.filter(
            (t) => t.participation_kind === 'individual',
        );
    const selected = draft?.selected ?? original;
    const teams = participant.entries.filter(
        (t) => t.participation_kind === 'team',
    );
    const dirty = !!draft && trialsChanged(draft);
    const label = (t: ParticipantTrial) =>
        [t.name, t.category, t.modality].filter(Boolean).join(' · ');
    const locked = (t: ParticipantTrial) =>
        t.has_results ||
        participant.entries.some(
            (entry) => entry.trial_id === t.trial_id && entry.has_results,
        );
    const toggle = (trial: ParticipantTrial) => {
        if (locked(trial)) return;
        form.clearErrors();
        const next = {
            original,
            selected: selected.some((t) => t.trial_id === trial.trial_id)
                ? selected.filter((t) => t.trial_id !== trial.trial_id)
                : [...selected, trial],
        };
        onChange(trialsChanged(next) ? next : undefined);
    };
    const save = () => {
        form.transform(() => ({
            add_trial_ids: selected
                .filter((t) => !original.some((s) => s.trial_id === t.trial_id))
                .map((t) => t.trial_id),
            remove_trial_ids: original
                .filter((t) => !selected.some((s) => s.trial_id === t.trial_id))
                .map((t) => t.trial_id),
        }));
        form.patch(
            routes.update.url({ competition, participant: participant.id }),
            {
                preserveScroll: true,
                onSuccess: () => {
                    onChange(undefined);
                    onSaved();
                },
            },
        );
    };
    return (
        <div className="contents">
            <div
                className="flex min-w-0 flex-wrap items-center gap-2 sm:col-start-1 sm:row-start-2"
                aria-label={`Pruebas de ${participant.name}`}
            >
                {selected.map((trial) => (
                    <Badge
                        key={trial.trial_id}
                        variant="secondary"
                        className="h-auto max-w-full gap-1 py-1 whitespace-normal"
                    >
                        <span>{label(trial)}</span>
                        {canUpdate && !locked(trial) && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-6 shrink-0"
                                disabled={form.processing}
                                aria-label={`Quitar ${trial.name} de ${participant.name}`}
                                onClick={() => toggle(trial)}
                            >
                                <X className="size-3" />
                            </Button>
                        )}
                    </Badge>
                ))}
                {teams.map((trial) => (
                    <Badge
                        key={trial.id}
                        variant="outline"
                        className="h-auto max-w-full py-1 whitespace-normal"
                    >
                        {label(trial)} · Equipo
                    </Badge>
                ))}
                {!selected.length && !teams.length && (
                    <span className="text-muted-foreground text-sm">
                        Sin pruebas asignadas
                    </span>
                )}
            </div>
            {canUpdate && participant.status !== 'withdrawn' && (
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full sm:col-start-2 sm:row-start-2"
                            disabled={form.processing}
                            aria-label={`Agregar prueba a ${participant.name}`}
                        >
                            <Plus className="size-4" /> Agregar prueba
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="w-[min(26rem,calc(100vw-2rem))] space-y-3"
                        aria-label={`Elegir pruebas para ${participant.name}`}
                    >
                        <label
                            htmlFor={searchId}
                            className="text-sm font-medium"
                        >
                            Buscar prueba
                        </label>
                        <Input
                            id={searchId}
                            value={q}
                            onChange={(e) => {
                                setQ(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Nombre de la prueba"
                        />
                        <LoadState {...list} />
                        <div className="max-h-64 space-y-1 overflow-y-auto">
                            {!list.error &&
                                list.data?.data.map((t) => {
                                    const tag: ParticipantTrial = {
                                        id: 0,
                                        trial_id: t.id,
                                        name: t.name,
                                        category: t.category?.name ?? null,
                                        modality: t.modality?.name ?? null,
                                        participation_kind: 'individual',
                                        has_results: false,
                                    };
                                    return (
                                        <label
                                            key={t.id}
                                            className="hover:bg-muted flex cursor-pointer items-start gap-2 rounded-md p-2 text-sm"
                                        >
                                            <Checkbox
                                                className="mt-0.5"
                                                checked={selected.some(
                                                    (s) => s.trial_id === t.id,
                                                )}
                                                disabled={
                                                    list.loading ||
                                                    form.processing ||
                                                    locked(tag) ||
                                                    (selected.length >= 100 &&
                                                        !selected.some(
                                                            (s) =>
                                                                s.trial_id ===
                                                                t.id,
                                                        ))
                                                }
                                                onCheckedChange={() =>
                                                    toggle(tag)
                                                }
                                            />
                                            <span>{label(tag)}</span>
                                        </label>
                                    );
                                })}
                            {!list.loading &&
                                !list.error &&
                                list.data?.total === 0 && (
                                    <p className="text-muted-foreground text-sm">
                                        No hay pruebas individuales para esta
                                        búsqueda.
                                    </p>
                                )}
                        </div>
                        {list.data && list.data.last_page > 1 && (
                            <Pager
                                page={list.data}
                                onPage={setPage}
                                disabled={list.loading}
                            />
                        )}
                    </PopoverContent>
                </Popover>
            )}
            {participant.entries.some(
                (t) => t.participation_kind === 'individual' && t.has_results,
            ) && (
                <p className="text-muted-foreground text-xs sm:col-span-2">
                    Las pruebas con resultados no se pueden quitar.
                </p>
            )}
            {participant.status === 'withdrawn' && canUpdate && (
                <p className="text-muted-foreground text-xs sm:col-span-2">
                    Reactiva al atleta para agregar pruebas.
                </p>
            )}
            {teams.length > 0 && (
                <Button
                    variant="link"
                    size="sm"
                    className="h-auto justify-self-start px-0 sm:col-span-2"
                    onClick={openResults}
                >
                    Gestionar equipos en Pruebas y resultados
                </Button>
            )}
            {Object.values(form.errors).map((error, i) => (
                <div key={i} className="sm:col-span-2">
                    <InputError message={error} />
                </div>
            ))}
            {dirty && (
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                    <Button size="sm" disabled={form.processing} onClick={save}>
                        {form.processing ? 'Guardando…' : 'Guardar pruebas'}
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        disabled={form.processing}
                        onClick={() => {
                            onChange(undefined);
                            form.clearErrors();
                        }}
                    >
                        Cancelar
                    </Button>
                    <span
                        className="text-muted-foreground text-xs sm:col-span-2"
                        role="status"
                    >
                        Cambios sin guardar
                    </span>
                </div>
            )}
        </div>
    );
}
