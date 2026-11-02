import InputError from '@/Components/InputError';
import { SportsCategory } from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
import { RecordField } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MultiSelect } from '@/components/ui/multi-select';
import { operationKey } from '@/lib/operation-key';
import competitionRoutes from '@/routes/competitions';
import routes from '@/routes/competitions/participation';
import { router, useForm } from '@inertiajs/react';
import { ListChecks, MoreHorizontal, Pencil } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import ParticipantTrials from './ParticipantTrials';
import { TrialForm } from './RecordForms';
import { usePanelReady } from './panel-loading';
import {
    Filters,
    FiltersCard,
    LoadState,
    Modal,
    ModalActions,
    PageData,
    Pager,
    useRemote,
    useSearch,
} from './participation-ui';
import { Entry, EventResult, NamedOption, Participant, Trial } from './types';
import { WorksheetEntry } from './worksheet';

type TrialSummary = Omit<Trial, 'entries'> & {
    entries_count: number;
    results_count: number;
};
function RosterEditor({
    competition,
    trial,
    entry,
    teams,
    onSaved,
    onDirtyChange,
}: {
    competition: number;
    trial: Trial;
    entry?: Entry;
    teams: NamedOption[];
    onSaved: () => void;
    onDirtyChange: (dirty: boolean) => void;
}) {
    const requestKey = useRef(operationKey());
    const [athleteIds, setAthleteIds] = useState<Record<number, number>>({});
    const [page, setPage] = useState(1);
    const [q, setQ] = useState('');
    const [selected, setSelected] = useState<Record<number, string>>(() =>
        Object.fromEntries(
            (entry?.members ?? []).map((m) => [
                m.competition_participant_id,
                m.name,
            ]),
        ),
    );
    const formId = useId();
    const membersId = useId();
    const form = useForm({
        competition_trial_id: trial.id,
        name: entry?.name ?? '',
        national_team_id: entry?.national_team_id?.toString() ?? '',
        participant_ids: (entry?.members ?? []).map(
            (m) => m.competition_participant_id,
        ),
    });
    const selectedKey = JSON.stringify(Object.keys(selected).sort());
    const initialSelected = JSON.stringify(
        (entry?.members ?? [])
            .map((member) => String(member.competition_participant_id))
            .sort(),
    );
    const dirty = form.isDirty || selectedKey !== initialSelected;
    useEffect(() => {
        onDirtyChange(dirty);
        return () => onDirtyChange(false);
    }, [dirty, onDirtyChange]);
    useEffect(() => {
        if (!dirty) return;
        const unload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        const stop = router.on('before', (event) => {
            if (
                event.detail.visit.method === 'get' &&
                !window.confirm(
                    'Hay cambios sin guardar en la inscripción. ¿Descartarlos?',
                )
            )
                event.preventDefault();
        });
        window.addEventListener('beforeunload', unload);
        return () => {
            stop();
            window.removeEventListener('beforeunload', unload);
        };
    }, [dirty]);
    const list = useRemote<PageData<Participant>>(
        routes.participants.url(competition),
        { page, q: useSearch(q) },
    );
    const toggle = (id: number, name: string, athleteId?: number) => {
        if (athleteId)
            setAthleteIds((current) => ({ ...current, [id]: athleteId }));
        setSelected((current) => {
            if (current[id]) {
                const next = { ...current };
                delete next[id];
                return next;
            }
            return trial.participation_kind === 'individual' && !!entry
                ? { [id]: name }
                : { ...current, [id]: name };
        });
    };
    return (
        <form
            id={formId}
            className="space-y-4"
            onSubmit={(event) => {
                event.preventDefault();
                form.transform((data) => ({
                    ...data,
                    participant_ids: Object.keys(selected).map(Number),
                }));
                const options = { preserveScroll: true, onSuccess: onSaved };
                if (!entry && trial.participation_kind === 'individual') {
                    const ids = Object.keys(selected).map(
                        (id) => athleteIds[Number(id)],
                    );
                    form.transform(() => ({
                        request_key: requestKey.current,
                        athlete_ids: ids,
                        assignments: [{ trial_id: trial.id, athlete_ids: ids }],
                        teams: [],
                    }));
                    form.post(routes.store.url(competition), options);
                } else if (entry)
                    form.patch(
                        competitionRoutes.entries.update.url({
                            competition,
                            entry: entry.id,
                        }),
                        options,
                    );
                else
                    form.post(
                        competitionRoutes.entries.store.url(competition),
                        options,
                    );
            }}
        >
            {(entry || trial.participation_kind === 'team') && (
                <RecordField
                    placeholder="Nombre del equipo o atleta"
                    label="Nombre de la participación"
                    value={form.data.name}
                    onChange={(value) => form.setData('name', value)}
                    required
                />
            )}
            {trial.participation_kind === 'team' && (
                <ChoiceField
                    labelOptional
                    label="Selección de referencia"
                    value={form.data.national_team_id}
                    options={teams.map((t) => ({
                        value: String(t.id),
                        label: t.name,
                    }))}
                    optional
                    onChange={(value) =>
                        form.setData('national_team_id', value)
                    }
                />
            )}
            {trial.participation_kind === 'team' ? (
                <div className="space-y-2">
                    <label htmlFor={membersId} className="text-sm font-medium">
                        Integrantes
                    </label>
                    <MultiSelect
                        id={membersId}
                        label="Integrantes"
                        placeholder="Seleccionar integrantes"
                        searchLabel="Buscar integrante"
                        emptyMessage="No se encontraron atletas convocados."
                        options={Object.fromEntries(
                            (!list.error ? (list.data?.data ?? []) : [])
                                .filter((p) => p.athlete_id)
                                .map((p) => [String(p.id), p.name]),
                        )}
                        value={Object.keys(selected)}
                        selectedLabels={selected}
                        showTags
                        disabled={form.processing}
                        loading={list.loading}
                        searchValue={q}
                        onSearchChange={(value) => {
                            setQ(value);
                            setPage(1);
                        }}
                        disabledOptions={(list.data?.data ?? [])
                            .filter(
                                (p) =>
                                    p.status === 'withdrawn' ||
                                    (!selected[p.id] &&
                                        Object.keys(selected).length >= 100),
                            )
                            .map((p) => String(p.id))}
                        status={
                            list.loading || list.error ? (
                                <LoadState {...list} />
                            ) : undefined
                        }
                        footer={
                            <Pager
                                page={list.data}
                                onPage={setPage}
                                disabled={list.loading || form.processing}
                            />
                        }
                        onChange={(ids) => {
                            const people = list.data?.data ?? [];
                            setSelected(
                                Object.fromEntries(
                                    ids.map((id) => [
                                        Number(id),
                                        selected[Number(id)] ??
                                            people.find(
                                                (p) => String(p.id) === id,
                                            )!.name,
                                    ]),
                                ),
                            );
                        }}
                    />
                    <p className="text-muted-foreground text-xs">
                        Los cambios se aplicarán al guardar la nómina.
                    </p>
                </div>
            ) : (
                <>
                    <p>
                        {Object.keys(selected).length} integrantes seleccionados
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {Object.entries(selected).map(([id, name]) => (
                            <Button
                                type="button"
                                variant="outline"
                                key={id}
                                onClick={() => toggle(Number(id), name)}
                            >
                                Quitar {name}
                            </Button>
                        ))}
                    </div>
                    <FiltersCard>
                    <Filters
                        q={q}
                        setQ={(value) => {
                            setQ(value);
                            setPage(1);
                        }}
                    />
                    </FiltersCard>
                    <LoadState {...list} />
                    <div className="grid gap-2 sm:grid-cols-2">
                        {!list.error &&
                            list.data?.data
                                .filter((p) => p.athlete_id)
                                .map((p) => (
                                    <label
                                        key={p.id}
                                        className="flex items-center gap-2 rounded-lg border p-3"
                                    >
                                        <Checkbox
                                            checked={!!selected[p.id]}
                                            disabled={
                                                p.status === 'withdrawn' ||
                                                (!selected[p.id] &&
                                                    Object.keys(selected)
                                                        .length >= 100)
                                            }
                                            onCheckedChange={() =>
                                                toggle(
                                                    p.id,
                                                    p.name,
                                                    p.athlete_id ?? undefined,
                                                )
                                            }
                                        />
                                        {p.name}
                                    </label>
                                ))}
                    </div>
                    <Pager page={list.data} onPage={setPage} />
                </>
            )}
            {Object.values(form.errors).map((error, index) => (
                <InputError key={index} message={error} />
            ))}
            <ModalActions>
                <Button
                    form={formId}
                    disabled={
                        form.processing || Object.keys(selected).length === 0
                    }
                >
                    {entry
                        ? 'Guardar nómina'
                        : trial.participation_kind === 'team'
                          ? 'Inscribir equipo'
                          : 'Inscribir atletas'}
                </Button>
            </ModalActions>
        </form>
    );
}
export default function TrialBrowser({
    competition,
    categories,
    modalities,
    teams,
    canUpdate,
    openEnrollment,
}: {
    competition: number;
    categories: SportsCategory[];
    modalities: NamedOption[];
    teams: NamedOption[];
    canUpdate: boolean;
    openEnrollment: () => void;
}) {
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [kind, setKind] = useState('');
    const [page, setPage] = useState(1);
    const [trial, setTrial] = useState<Trial & { entries_count: number }>();
    const [creating, setCreating] = useState(false);
    const [editor, setEditor] = useState<'trial' | 'roster'>();
    const [entryId, setEntryId] = useState<number>();
    const [revision, setRevision] = useState(0);
    const [editorDirty, setEditorDirty] = useState(false);
    const changeDirty = useCallback(
        (dirty: boolean) => setEditorDirty(dirty),
        [],
    );
    const list = useRemote<PageData<TrialSummary>>(
        routes.trials.url(competition),
        { q: useSearch(q), category_id: category, kind, page },
        revision,
    );
    usePanelReady(Boolean(list.data || list.error));
    useEffect(() => {
        setTrial((current) => {
            const fresh = list.data?.data.find(
                (item) => item.id === current?.id,
            );
            return fresh ? { ...fresh, entries: [] } : current;
        });
    }, [list.data]);
    const detail = useRemote<{
        entry: Entry;
        results: PageData<EventResult>;
    }>(
        entryId ? routes.entry.url({ competition, entry: entryId }) : null,
        {},
        revision,
    );
    const refresh = () => setRevision((value) => value + 1);
    const back = () => {
        if (
            editorDirty &&
            !window.confirm(
                'Hay cambios sin guardar en la inscripción. ¿Descartarlos?',
            )
        )
            return;
        setEditor(undefined);
        setEntryId(undefined);
        setEditorDirty(false);
    };
    const openRoster = (entry?: WorksheetEntry) => {
        setEntryId(entry?.id);
        setEditor('roster');
    };
    const savedEditor = () => {
        setEditor(undefined);
        setEntryId(undefined);
        setEditorDirty(false);
        refresh();
    };
    const filter = (setter: (value: string) => void, value: string) => {
        setter(value);
        setPage(1);
    };
    let editorContent;
    if (trial && editor === 'trial')
        editorContent = (
            <TrialForm
                competition={competition}
                categories={categories}
                modalities={modalities}
                trial={trial}
                hasEntries={trial.entries_count > 0}
                onSaved={savedEditor}
            />
        );
    if (trial && editor === 'roster')
        editorContent =
            entryId && (detail.data?.entry.id !== entryId || detail.loading) ? (
                <LoadState {...detail} />
            ) : (
                <>
                    {entryId && <LoadState {...detail} />}
                    {(!entryId ||
                        (!detail.loading &&
                            !detail.error &&
                            detail.data?.entry.id === entryId)) && (
                        <RosterEditor
                            key={entryId ?? 'new'}
                            competition={competition}
                            trial={trial}
                            entry={entryId ? detail.data?.entry : undefined}
                            teams={teams}
                            onSaved={savedEditor}
                            onDirtyChange={changeDirty}
                        />
                    )}
                </>
            );
    return (
        <div className="space-y-4">
            {canUpdate && (
                <div className="flex flex-wrap justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={openEnrollment}>
                        Convocar atletas
                    </Button>
                    <Button onClick={() => setCreating(true)}>
                        Añadir prueba
                    </Button>
                </div>
            )}
            <FiltersCard>
                <Filters
                    q={q}
                    setQ={(value) => filter(setQ, value)}
                    category={category}
                    setCategory={(value) => filter(setCategory, value)}
                    categories={categories}
                >
                    <ChoiceField
                        label="Tipo de participación"
                        emptyLabel="Todos los tipos"
                        value={kind}
                        options={dictionaryOptions({
                            individual: 'Individual',
                            team: 'Equipo',
                        })}
                        optional
                        onChange={(value) => filter(setKind, value)}
                    />
                </Filters>
            </FiltersCard>
            <LoadState {...list} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {!list.error &&
                    list.data?.data.map((item) => (
                        <div
                            key={item.id}
                            className="flex min-w-0 flex-col gap-2 rounded-lg border p-3"
                            data-trial-id={item.id}
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <h3
                                    className="line-clamp-1 min-w-0 flex-1 font-medium"
                                    title={item.name}
                                >
                                    {item.name}
                                </h3>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="bg-muted/60 size-9 shrink-0"
                                            aria-label={`Acciones de ${item.name}`}
                                        >
                                            <MoreHorizontal className="size-5" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onSelect={() => {
                                                setTrial({
                                                    ...item,
                                                    entries: [],
                                                });
                                                setEditor(undefined);
                                            }}
                                        >
                                            <ListChecks className="size-4" />
                                            Inscripciones y resultados
                                        </DropdownMenuItem>
                                        {canUpdate && (
                                            <DropdownMenuItem
                                                onSelect={() => {
                                                    setTrial({
                                                        ...item,
                                                        entries: [],
                                                    });
                                                    setEditor('trial');
                                                }}
                                            >
                                                <Pencil className="size-4" />
                                                Editar
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                            <div className="text-sm">
                                <p>
                                    Categoría:{' '}
                                    {item.category?.name ?? 'Sin categoría'}
                                </p>
                                <p>
                                    Modalidad:{' '}
                                    {item.modality?.name ?? 'Sin modalidad'}
                                </p>
                                <p>
                                    Tipo:{' '}
                                    {item.participation_kind === 'team'
                                        ? 'Equipo'
                                        : 'Individual'}
                                </p>
                                <p>
                                    {item.entries_count}{' '}
                                    {item.participation_kind === 'team'
                                        ? item.entries_count === 1
                                            ? 'equipo'
                                            : 'equipos'
                                        : item.entries_count === 1
                                          ? 'atleta inscrito'
                                          : 'atletas inscritos'}{' '}
                                    · {item.results_count}{' '}
                                    {item.results_count === 1
                                        ? 'resultado'
                                        : 'resultados'}
                                </p>
                            </div>
                        </div>
                    ))}
            </div>
            {!list.loading && !list.error && list.data?.total === 0 && (
                <p className="text-muted-foreground">
                    No hay pruebas para estos filtros.
                </p>
            )}
            <Pager page={list.data} onPage={setPage} disabled={list.loading} />
            {creating && (
                <Modal title="Añadir prueba" onClose={() => setCreating(false)}>
                    <TrialForm
                        competition={competition}
                        categories={categories}
                        modalities={modalities}
                        onSaved={() => {
                            setCreating(false);
                            refresh();
                        }}
                    />
                </Modal>
            )}
            {trial && (
                <ParticipantTrials
                    key={trial.id}
                    competition={competition}
                    trial={trial}
                    canUpdate={canUpdate}
                    revision={revision}
                    onSaved={refresh}
                    onClose={() => {
                        setTrial(undefined);
                        setEditor(undefined);
                    }}
                    openResults={() => {}}
                    toolbar={
                        canUpdate && (
                            <Button
                                variant="outline"
                                onClick={() => openRoster()}
                            >
                                {trial.participation_kind === 'team'
                                    ? 'Inscribir equipo'
                                    : 'Inscribir atletas'}
                            </Button>
                        )
                    }
                    editor={
                        editor
                            ? {
                                  title:
                                      editor === 'trial'
                                          ? 'Editar prueba'
                                          : entryId
                                            ? 'Editar nómina'
                                            : trial.participation_kind ===
                                                'team'
                                              ? 'Inscribir equipo'
                                              : 'Inscribir atletas',
                                  compact: editor === 'roster',
                                  content: editorContent,
                                  onBack: back,
                              }
                            : undefined
                    }
                    onEditRoster={openRoster}
                />
            )}
        </div>
    );
}
