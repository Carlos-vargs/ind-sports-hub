import InputError from '@/Components/InputError';
import ChoiceField from '@/components/sports/choice-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import participation from '@/routes/competitions/participation';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    Candidate,
    Filters,
    FiltersCard,
    LoadState,
    Modal,
    ModalActions,
    PageData,
    Pager,
    PersonCard,
    useRemote,
    useSearch,
} from './participation-ui';
import { NamedOption } from './types';

export default function BulkEnrollment({
    competition,
    requestKey,
    categories,
    teams,
    onClose,
}: {
    competition: number;
    requestKey: string;
    categories: NamedOption[];
    teams: NamedOption[];
    onClose: () => void;
}) {
    const [selected, setSelected] = useState<Record<number, Candidate>>({});
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [team, setTeam] = useState('');
    const [status, setStatus] = useState('available');
    const [page, setPage] = useState(1);
    const [discard, setDiscard] = useState(false);
    const form = useForm({
        request_key: requestKey,
        athlete_ids: [] as number[],
        assignments: [],
        teams: [],
    });
    const list = useRemote<PageData<Candidate>>(
        participation.candidates.url(competition),
        {
            page,
            q: useSearch(q),
            category_id: category,
            team_id: team,
            status,
        },
    );
    const values = Object.values(selected);
    const visible = (list.data?.data ?? []).filter(
        (a) => a.status !== 'withdrawn' && !a.participant_id,
    );
    const selectedVisible = visible.filter((a) => !!selected[a.id]).length;
    const allVisibleSelected =
        visible.length > 0 && selectedVisible === visible.length;
    const updateFilter = (setter: (v: string) => void, v: string) => {
        setter(v);
        setPage(1);
    };
    const toggle = (a: Candidate) =>
        setSelected((current) => {
            const next = { ...current };
            if (next[a.id]) delete next[a.id];
            else if (
                Object.keys(next).length < 100 &&
                a.status !== 'withdrawn' &&
                !a.participant_id
            )
                next[a.id] = a;
            return next;
        });
    const close = () => {
        if (form.processing) return;
        if (values.length) setDiscard(true);
        else onClose();
    };
    const submit = () => {
        form.transform((data) => ({
            ...data,
            athlete_ids: values.map((a) => a.id),
        }));
        form.post(participation.store.url(competition), {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };
    return (
        <Modal
            title="Convocar atletas"
            description="Selecciona atletas y guarda la convocatoria. Después podrás agregar sus pruebas junto a cada nombre."
            onClose={close}
        >
            <div className="space-y-4">
                <p role="status" className="font-medium">
                    {values.length} / 100 atletas seleccionados
                </p>
                {discard && (
                    <div
                        role="alert"
                        className="space-y-3 rounded-lg border p-3"
                    >
                        <p>
                            Hay una selección pendiente. ¿Descartar el borrador?
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => setDiscard(false)}
                        >
                            Continuar editando
                        </Button>
                        <Button onClick={onClose}>Descartar y cerrar</Button>
                    </div>
                )}
                {Object.values(form.errors).map((error, i) => (
                    <InputError key={i} message={error} />
                ))}
                <FiltersCard>
                    <Filters
                        includeAvailable
                        q={q}
                        setQ={(v) => updateFilter(setQ, v)}
                        category={category}
                        setCategory={(v) => updateFilter(setCategory, v)}
                        categories={categories}
                        status={status}
                        setStatus={(v) => updateFilter(setStatus, v)}
                    />
                    <ChoiceField
                        label="Selección o preselección"
                        value={team}
                        options={teams.map((team) => ({
                            value: String(team.id),
                            label: `${team.name} · ${team.kind === 'preselection' ? 'Preselección' : 'Selección'}`,
                        }))}
                        onChange={(v) => updateFilter(setTeam, v)}
                        optional
                    />
                </FiltersCard>
                <LoadState {...list} />
                <div className="flex justify-end">
                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                            checked={
                                allVisibleSelected
                                    ? true
                                    : selectedVisible
                                      ? 'indeterminate'
                                      : false
                            }
                            disabled={
                                list.loading ||
                                !!list.error ||
                                !visible.length ||
                                (!allVisibleSelected && values.length >= 100)
                            }
                            onCheckedChange={(checked) =>
                                setSelected((current) => {
                                    const next = { ...current };
                                    for (const athlete of visible) {
                                        if (checked !== true)
                                            delete next[athlete.id];
                                        else if (
                                            !next[athlete.id] &&
                                            Object.keys(next).length < 100
                                        )
                                            next[athlete.id] = athlete;
                                    }
                                    return next;
                                })
                            }
                        />
                        Seleccionar todos
                    </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {!list.data &&
                        Array.from({ length: 12 }, (_, index) => (
                            <div
                                key={index}
                                aria-hidden="true"
                                className="space-y-2 rounded-lg border p-3"
                            >
                                <div className="flex items-start gap-2">
                                    <Skeleton className="size-10 shrink-0 rounded-full" />
                                    <div className="flex-1 space-y-1">
                                        <Skeleton className="h-5 w-3/4" />
                                        <Skeleton className="h-5 w-full" />
                                        <Skeleton className="h-5 w-1/2" />
                                    </div>
                                </div>
                                <Skeleton className="h-8 w-full" />
                            </div>
                        ))}
                    {!list.error &&
                        list.data?.data.map((a) => (
                            <PersonCard
                                key={a.id}
                                compact
                                name={a.name}
                                category={a.category}
                                status={a.status}
                            >
                                <Button
                                    type="button"
                                    className="w-full"
                                    variant={
                                        selected[a.id] ? 'default' : 'outline'
                                    }
                                    aria-pressed={!!selected[a.id]}
                                    aria-label={`${selected[a.id] ? 'Quitar de selección a' : 'Seleccionar a'} ${a.name}`}
                                    disabled={
                                        list.loading ||
                                        a.status === 'withdrawn' ||
                                        !!a.participant_id ||
                                        (!selected[a.id] &&
                                            values.length >= 100)
                                    }
                                    onClick={() => toggle(a)}
                                >
                                    {selected[a.id]
                                        ? 'Seleccionado'
                                        : a.participant_id
                                          ? 'Ya convocado'
                                          : 'Seleccionar'}
                                </Button>
                                {a.status === 'withdrawn' && (
                                    <p className="text-muted-foreground mt-2 text-xs">
                                        Reactiva su participación desde la
                                        convocatoria.
                                    </p>
                                )}
                            </PersonCard>
                        ))}
                </div>
                <Pager
                    page={list.data}
                    onPage={setPage}
                    disabled={list.loading}
                />

                {!list.loading && !list.error && list.data?.total === 0 && (
                    <p className="text-muted-foreground">
                        No hay atletas para estos filtros.
                    </p>
                )}
                <ModalActions>
                    <Button
                        variant="outline"
                        disabled={form.processing}
                        onClick={close}
                    >
                        Cerrar
                    </Button>
                    <Button
                        disabled={form.processing || !values.length}
                        onClick={submit}
                    >
                        {form.processing
                            ? 'Guardando…'
                            : 'Guardar convocatoria'}
                    </Button>
                </ModalActions>
            </div>
        </Modal>
    );
}
