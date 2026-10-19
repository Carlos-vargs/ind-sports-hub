import InputError from '@/Components/InputError';
import ChoiceField, { namedOptions } from '@/components/sports/choice-field';
import { RecordField } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import participation from '@/routes/competitions/participation';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    Candidate,
    Disclosure,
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
import { NamedOption, Trial } from './types';

type TeamDraft = {
    trial_id: number;
    name: string;
    national_team_id: number | null;
    athlete_ids: number[];
};
type SummaryTrial = Omit<Trial, 'entries'> & {
    entries_count: number;
    results_count: number;
};
function TrialPicker({
    competition,
    categoryId,
    kind,
    selected,
    onToggle,
}: {
    competition: number;
    categoryId: number | null;
    kind: string;
    selected: Record<number, SummaryTrial>;
    onToggle: (t: SummaryTrial) => void;
}) {
    const [q, setQ] = useState('');
    const [page, setPage] = useState(1);
    const [allCategories, setAllCategories] = useState(false);
    const list = useRemote<PageData<SummaryTrial>>(
        participation.trials.url(competition),
        {
            page,
            q: useSearch(q),
            kind,
            category_id: allCategories ? '' : (categoryId ?? ''),
        },
    );
    return (
        <div className="space-y-3">
            <FiltersCard>
                <div className="flex flex-wrap items-center gap-2">
                    <Filters
                        q={q}
                        setQ={(v) => {
                            setQ(v);
                            setPage(1);
                        }}
                    />
                    <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                            checked={allCategories}
                            onCheckedChange={(checked) => {
                                setAllCategories(checked === true);
                                setPage(1);
                            }}
                        />
                        Ver otras categorías
                    </label>
                </div>
            </FiltersCard>
            <LoadState {...list} />
            <div className="grid gap-2 sm:grid-cols-2">
                {!list.error &&
                    list.data?.data.map((t) => (
                        <label
                            key={t.id}
                            className="flex items-center gap-2 rounded-lg border p-3 text-sm"
                        >
                            <Checkbox
                                checked={!!selected[t.id]}
                                onCheckedChange={() => onToggle(t)}
                            />
                            {t.name} · {t.category?.name ?? 'Sin categoría'} ·{' '}
                            {t.modality?.name ?? 'Sin modalidad'}
                        </label>
                    ))}
            </div>
            <div className="flex flex-wrap gap-2">
                {Object.values(selected).map((t) => (
                    <Button
                        type="button"
                        key={t.id}
                        variant="outline"
                        size="sm"
                        onClick={() => onToggle(t)}
                    >
                        Quitar {t.name}
                    </Button>
                ))}
            </div>
            <Pager page={list.data} onPage={setPage} disabled={list.loading} />
        </div>
    );
}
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
    const [groupTrials, setGroupTrials] = useState<
        Record<string, Record<number, SummaryTrial>>
    >({});
    const [overrides, setOverrides] = useState<
        Record<number, Record<number, SummaryTrial>>
    >({});
    const [teamDrafts, setTeamDrafts] = useState<TeamDraft[]>([]);
    const [teamTrials, setTeamTrials] = useState<Record<number, SummaryTrial>>(
        {},
    );
    const [stage, setStage] = useState(0);
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [team, setTeam] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [solo, setSolo] = useState(false);
    const [discard, setDiscard] = useState(false);
    const form = useForm({
        request_key: requestKey,
        athlete_ids: [] as number[],
        assignments: [] as { trial_id: number; athlete_ids: number[] }[],
        teams: [] as TeamDraft[],
    });
    const list = useRemote<PageData<Candidate>>(
        stage === 0 ? participation.candidates.url(competition) : null,
        { page, q: useSearch(q), category_id: category, team_id: team, status },
    );
    const values = Object.values(selected);
    const visible = (list.data?.data ?? []).filter(
        (a) => a.status !== 'withdrawn',
    );
    const selectedVisible = visible.filter((a) => !!selected[a.id]).length;
    const allVisibleSelected =
        visible.length > 0 && selectedVisible === visible.length;

    const groups = values.reduce<Record<string, Candidate[]>>((groups, a) => {
        const key = String(a.category_id ?? 'none');
        (groups[key] ??= []).push(a);
        return groups;
    }, {});
    const updateFilter = (setter: (v: string) => void, v: string) => {
        setter(v);
        setPage(1);
    };
    const toggle = (a: Candidate) =>
        setSelected((current) => {
            const next = { ...current };
            if (next[a.id]) delete next[a.id];
            else if (Object.keys(next).length < 100 && a.status !== 'withdrawn')
                next[a.id] = a;
            return next;
        });
    const assignedTrials = (a: Candidate) =>
        overrides[a.id] ?? groupTrials[String(a.category_id ?? 'none')] ?? {};
    const assignments: Record<number, number[]> = {};
    if (!solo)
        values.forEach((a) =>
            Object.values(assignedTrials(a)).forEach((t) => {
                (assignments[t.id] ??= []).push(a.id);
            }),
        );
    const activeTeams = solo
        ? []
        : teamDrafts.map((t) => ({
              ...t,
              athlete_ids: t.athlete_ids.filter((id) => !!selected[id]),
          }));
    const validTeams = activeTeams.every(
        (t) => t.trial_id && t.name.trim() && t.athlete_ids.length,
    );
    const newEntries =
        values.reduce(
            (count, a) =>
                count +
                (solo
                    ? 0
                    : Object.values(assignedTrials(a)).filter(
                          (t) => !a.trial_ids.includes(t.id),
                      ).length),
            0,
        ) + activeTeams.length;
    const existingEntries = values.reduce(
        (count, a) =>
            count +
            (solo
                ? 0
                : Object.values(assignedTrials(a)).filter((t) =>
                      a.trial_ids.includes(t.id),
                  ).length),
        0,
    );
    const close = () => {
        if (form.processing) return;
        if (values.length) setDiscard(true);
        else onClose();
    };
    const submit = () => {
        form.transform(() => ({
            request_key: form.data.request_key,
            athlete_ids: values.map((a) => a.id),
            assignments: Object.entries(assignments).map(([id, ids]) => ({
                trial_id: Number(id),
                athlete_ids: ids,
            })),
            teams: activeTeams,
        }));
        form.post(participation.store.url(competition), {
            preserveScroll: true,
            onSuccess: onClose,
        });
    };
    return (
        <Modal
            title="Convocar e inscribir atletas"
            size="wide"
            description="Selecciona hasta 100 atletas, asigna sus pruebas por categoría y guarda una vez."
            onClose={close}
        >
            <div className="space-y-5">
                <div className="dark:bg-card sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b bg-white pb-3">
                    <strong role="status">
                        {values.length} / 100 atletas seleccionados
                    </strong>
                    <span className="text-muted-foreground text-sm">
                        {['1. Selección', '2. Pruebas', '3. Revisión'][stage]}
                    </span>
                </div>
                {discard && (
                    <div
                        role="alert"
                        className="space-y-3 rounded-lg border p-4"
                    >
                        <p>
                            Hay una selección pendiente. ¿Descartar el borrador?
                        </p>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDiscard(false)}
                            >
                                Continuar editando
                            </Button>
                            <Button type="button" onClick={onClose}>
                                Descartar y cerrar
                            </Button>
                        </div>
                    </div>
                )}
                {Object.values(form.errors).length > 0 && (
                    <div role="alert">
                        {Object.values(form.errors).map((e, i) => (
                            <InputError key={i} message={e} />
                        ))}
                    </div>
                )}
                {stage === 0 && (
                    <>
                        <FiltersCard>
                            <Filters
                                includeAvailable
                                q={q}
                                setQ={(v) => updateFilter(setQ, v)}
                                category={category}
                                setCategory={(v) =>
                                    updateFilter(setCategory, v)
                                }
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
                                        (!allVisibleSelected &&
                                            values.length >= 100)
                                    }
                                    onCheckedChange={(checked) =>
                                        setSelected((current) => {
                                            const next = { ...current };
                                            for (const athlete of visible) {
                                                if (checked !== true)
                                                    delete next[athlete.id];
                                                else if (
                                                    !next[athlete.id] &&
                                                    Object.keys(next).length <
                                                        100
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
                                                selected[a.id]
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            aria-pressed={!!selected[a.id]}
                                            aria-label={`${selected[a.id] ? 'Quitar de selección a' : 'Seleccionar a'} ${a.name}`}
                                            disabled={
                                                list.loading ||
                                                a.status === 'withdrawn' ||
                                                (!selected[a.id] &&
                                                    values.length >= 100)
                                            }
                                            onClick={() => toggle(a)}
                                        >
                                            {selected[a.id]
                                                ? 'Seleccionado'
                                                : 'Seleccionar'}
                                        </Button>
                                        {a.status === 'withdrawn' && (
                                            <p className="text-muted-foreground mt-2 text-xs">
                                                Reactiva su participación desde
                                                la convocatoria.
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
                    </>
                )}
                {stage === 1 && (
                    <>
                        <label className="flex h-10 items-center gap-2">
                            <Checkbox
                                checked={solo}
                                onCheckedChange={(checked) =>
                                    setSolo(checked === true)
                                }
                            />
                            Solo convocar, sin inscribir en pruebas
                        </label>
                        {!solo && (
                            <>
                                {Object.entries(groups).map(
                                    ([key, athletes]) => (
                                        <section
                                            key={key}
                                            className="space-y-3 rounded-lg border p-4"
                                        >
                                            <h3 className="font-semibold">
                                                {athletes?.[0].category ??
                                                    'Sin categoría registrada'}{' '}
                                                · {athletes?.length} atletas
                                            </h3>
                                            <TrialPicker
                                                competition={competition}
                                                categoryId={
                                                    athletes?.[0].category_id ??
                                                    null
                                                }
                                                kind="individual"
                                                selected={
                                                    groupTrials[key] ?? {}
                                                }
                                                onToggle={(t) =>
                                                    setGroupTrials(
                                                        (current) => {
                                                            const next = {
                                                                ...current[key],
                                                            };
                                                            if (next[t.id])
                                                                delete next[
                                                                    t.id
                                                                ];
                                                            else next[t.id] = t;
                                                            return {
                                                                ...current,
                                                                [key]: next,
                                                            };
                                                        },
                                                    )
                                                }
                                            />
                                            {athletes?.map((a) => (
                                                <Disclosure
                                                    key={a.id}
                                                    title={`Ajustar pruebas de ${a.name}${overrides[a.id] ? ' · Personalizado' : ''}`}
                                                >
                                                    <TrialPicker
                                                        competition={
                                                            competition
                                                        }
                                                        categoryId={
                                                            a.category_id
                                                        }
                                                        kind="individual"
                                                        selected={assignedTrials(
                                                            a,
                                                        )}
                                                        onToggle={(t) =>
                                                            setOverrides(
                                                                (current) => {
                                                                    const next =
                                                                        {
                                                                            ...assignedTrials(
                                                                                a,
                                                                            ),
                                                                        };
                                                                    if (
                                                                        next[
                                                                            t.id
                                                                        ]
                                                                    )
                                                                        delete next[
                                                                            t.id
                                                                        ];
                                                                    else
                                                                        next[
                                                                            t.id
                                                                        ] = t;
                                                                    return {
                                                                        ...current,
                                                                        [a.id]:
                                                                            next,
                                                                    };
                                                                },
                                                            )
                                                        }
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            setOverrides(
                                                                (current) => {
                                                                    const next =
                                                                        {
                                                                            ...current,
                                                                        };
                                                                    delete next[
                                                                        a.id
                                                                    ];
                                                                    return next;
                                                                },
                                                            )
                                                        }
                                                    >
                                                        Usar selección de la
                                                        categoría
                                                    </Button>
                                                </Disclosure>
                                            ))}
                                        </section>
                                    ),
                                )}
                                <Disclosure title="Inscribir equipos explícitamente">
                                    <div className="mt-4 space-y-4">
                                        <p className="text-muted-foreground text-sm">
                                            Elegir una prueba colectiva añade un
                                            equipo nuevo con su propia nómina.
                                            Una categoría no crea equipos
                                            automáticamente.
                                        </p>
                                        <TrialPicker
                                            competition={competition}
                                            categoryId={null}
                                            kind="team"
                                            selected={teamTrials}
                                            onToggle={(t) => {
                                                setTeamTrials((current) => {
                                                    const next = { ...current };
                                                    if (next[t.id])
                                                        delete next[t.id];
                                                    else next[t.id] = t;
                                                    return next;
                                                });
                                                setTeamDrafts((current) =>
                                                    current.some(
                                                        (row) =>
                                                            row.trial_id ===
                                                            t.id,
                                                    )
                                                        ? current.filter(
                                                              (row) =>
                                                                  row.trial_id !==
                                                                  t.id,
                                                          )
                                                        : [
                                                              ...current,
                                                              {
                                                                  trial_id:
                                                                      t.id,
                                                                  name: '',
                                                                  national_team_id:
                                                                      null,
                                                                  athlete_ids:
                                                                      [],
                                                              },
                                                          ],
                                                );
                                            }}
                                        />
                                        {teamDrafts.map((t, i) => (
                                            <section
                                                key={t.trial_id}
                                                className="space-y-3 rounded-lg border p-3"
                                            >
                                                <h4>
                                                    {
                                                        teamTrials[t.trial_id]
                                                            ?.name
                                                    }
                                                </h4>
                                                <RecordField
                                                    required
                                                    label="Nombre del equipo"
                                                    value={t.name}
                                                    onChange={(name) =>
                                                        setTeamDrafts(
                                                            (current) =>
                                                                current.map(
                                                                    (row, n) =>
                                                                        n === i
                                                                            ? {
                                                                                  ...row,
                                                                                  name,
                                                                              }
                                                                            : row,
                                                                ),
                                                        )
                                                    }
                                                />
                                                <ChoiceField
                                                    labelOptional
                                                    label="Selección de referencia"
                                                    value={String(
                                                        t.national_team_id ??
                                                            '',
                                                    )}
                                                    options={namedOptions(
                                                        teams,
                                                    )}
                                                    optional
                                                    onChange={(id) =>
                                                        setTeamDrafts(
                                                            (current) =>
                                                                current.map(
                                                                    (row, n) =>
                                                                        n === i
                                                                            ? {
                                                                                  ...row,
                                                                                  national_team_id:
                                                                                      id
                                                                                          ? Number(
                                                                                                id,
                                                                                            )
                                                                                          : null,
                                                                              }
                                                                            : row,
                                                                ),
                                                        )
                                                    }
                                                />
                                                <fieldset className="space-y-2">
                                                    <legend>
                                                        Nómina del equipo
                                                    </legend>
                                                    {values.map((a) => (
                                                        <label
                                                            key={a.id}
                                                            className="flex items-center gap-2"
                                                        >
                                                            <Checkbox
                                                                checked={t.athlete_ids.includes(
                                                                    a.id,
                                                                )}
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    setTeamDrafts(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.map(
                                                                                (
                                                                                    row,
                                                                                    n,
                                                                                ) =>
                                                                                    n ===
                                                                                    i
                                                                                        ? {
                                                                                              ...row,
                                                                                              athlete_ids:
                                                                                                  checked ===
                                                                                                  true
                                                                                                      ? [
                                                                                                            ...row.athlete_ids,
                                                                                                            a.id,
                                                                                                        ]
                                                                                                      : row.athlete_ids.filter(
                                                                                                            (
                                                                                                                id,
                                                                                                            ) =>
                                                                                                                id !==
                                                                                                                a.id,
                                                                                                        ),
                                                                                          }
                                                                                        : row,
                                                                            ),
                                                                    )
                                                                }
                                                            />
                                                            {a.name}
                                                        </label>
                                                    ))}
                                                </fieldset>
                                            </section>
                                        ))}
                                    </div>
                                </Disclosure>
                            </>
                        )}
                    </>
                )}
                {stage === 2 && (
                    <div className="space-y-3">
                        <h3 className="font-semibold">
                            Resumen antes de guardar
                        </h3>
                        <p>
                            {values.filter((a) => !a.participant_id).length}{' '}
                            nuevas convocatorias ·{' '}
                            {values.filter((a) => !!a.participant_id).length}{' '}
                            participantes existentes
                        </p>
                        <p>
                            {newEntries} inscripciones previstas ·{' '}
                            {existingEntries} inscripciones individuales ya
                            existentes
                        </p>
                        <p className="text-muted-foreground text-sm">
                            Se conservarán estados y nóminas existentes. Los
                            equipos coincidentes se verificarán en el servidor.
                        </p>
                        {values.map((a) => (
                            <div key={a.id} className="rounded-lg border p-3">
                                <strong>{a.name}</strong>
                                <p className="text-sm">
                                    {solo
                                        ? 'Solo convocatoria'
                                        : Object.values(assignedTrials(a))
                                              .map((t) => t.name)
                                              .join(' · ') ||
                                          'Sin pruebas individuales'}
                                </p>
                            </div>
                        ))}
                        {!validTeams && (
                            <InputError message="Completa nombre y nómina de cada equipo antes de guardar." />
                        )}
                    </div>
                )}
                <ModalActions>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={form.processing}
                        onClick={stage > 0 ? () => setStage(stage - 1) : close}
                    >
                        {stage > 0 ? 'Anterior' : 'Cerrar'}
                    </Button>
                    {stage < 2 ? (
                        <Button
                            type="button"
                            disabled={!values.length}
                            onClick={() => setStage(stage + 1)}
                        >
                            Continuar
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            disabled={
                                form.processing || !values.length || !validTeams
                            }
                            onClick={submit}
                        >
                            {form.processing
                                ? 'Guardando…'
                                : 'Guardar convocatoria e inscripciones'}
                        </Button>
                    )}
                </ModalActions>
            </div>
        </Modal>
    );
}
