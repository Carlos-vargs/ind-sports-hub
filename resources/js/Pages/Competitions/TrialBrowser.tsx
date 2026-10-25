import InputError from '@/Components/InputError';
import { SportsCategory } from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { formatCount, formatMark } from '@/lib/display-number';
import competitionRoutes from '@/routes/competitions';
import routes from '@/routes/competitions/participation';
import { useForm } from '@inertiajs/react';
import { useId, useState } from 'react';
import { ReconcileForm, ResultForm, TrialForm } from './RecordForms';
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
import {
    Entry,
    EventResult,
    LegacyPerformance,
    NamedOption,
    Participant,
    Trial,
    medals,
    outcomes,
} from './types';

type TrialSummary = Omit<Trial, 'entries'> & {
    entries_count: number;
    results_count: number;
};
function ResultSummary({
    result: r,
    members = [],
}: {
    result: EventResult;
    members?: Entry['members'];
}) {
    return (
        <div className="space-y-1 rounded-lg border p-3 text-sm">
            <p className="font-medium">
                {r.phase}
                {r.attempt ? ` · Intento ${formatCount(r.attempt)}` : ''} ·{' '}
                {r.is_final ? 'Final' : 'Intermedio'}
                {r.medal ? ` · ${medals[r.medal]}` : ''}
            </p>
            <p>
                {r.position ? `Posición ${formatCount(r.position)} · ` : ''}
                {r.mark != null
                    ? `${formatMark(r.mark)} ${r.unit ?? ''}`
                    : 'Sin marca'}
            </p>
            {r.score && (
                <p>
                    Puntuación: {r.score} / {r.opponent_score ?? '—'}
                </p>
            )}
            {(r.opponent || r.opponent_representation) && (
                <p>
                    Rival: {r.opponent} · {r.opponent_representation}
                </p>
            )}
            {r.outcome && <p>{outcomes[r.outcome]}</p>}
            {r.recognized_participant_id && (
                <p>
                    Reconocimiento individual:{' '}
                    {members.find(
                        (member) =>
                            member.competition_participant_id ===
                            r.recognized_participant_id,
                    )?.name ?? 'Integrante'}
                </p>
            )}
            {r.notes && (
                <p className="text-muted-foreground whitespace-pre-wrap">
                    {r.notes}
                </p>
            )}
        </div>
    );
}
function RosterEditor({
    competition,
    trial,
    entry,
    teams,
    onSaved,
}: {
    competition: number;
    trial: Trial;
    entry?: Entry;
    teams: NamedOption[];
    onSaved: () => void;
}) {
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
    const form = useForm({
        competition_trial_id: trial.id,
        name: entry?.name ?? '',
        national_team_id: entry?.national_team_id?.toString() ?? '',
        participant_ids: (entry?.members ?? []).map(
            (m) => m.competition_participant_id,
        ),
    });
    const list = useRemote<PageData<Participant>>(
        routes.participants.url(competition),
        { page, q: useSearch(q) },
    );
    const toggle = (id: number, name: string) =>
        setSelected((current) => {
            if (current[id]) {
                const next = { ...current };
                delete next[id];
                return next;
            }
            return trial.participation_kind === 'individual'
                ? { [id]: name }
                : { ...current, [id]: name };
        });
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
                if (entry)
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
            <RecordField
                label="Nombre de la participación"
                value={form.data.name}
                onChange={(value) => form.setData('name', value)}
                required
            />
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
            <p>{Object.keys(selected).length} integrantes seleccionados</p>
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
                                    disabled={p.status === 'withdrawn'}
                                    onCheckedChange={() => toggle(p.id, p.name)}
                                />
                                {p.name}
                            </label>
                        ))}
            </div>
            <Pager page={list.data} onPage={setPage} />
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
                    {entry ? 'Guardar nómina' : 'Inscribir equipo'}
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
    const [trialId, setTrialId] = useState<number>();
    const [entryId, setEntryId] = useState<number>();
    const [entryPage, setEntryPage] = useState(1);
    const [resultPage, setResultPage] = useState(1);
    const [editor, setEditor] = useState<
        | 'trial-new'
        | 'trial-edit'
        | 'result-new'
        | 'result-edit'
        | 'roster'
        | 'team-new'
        | 'reconcile'
    >();
    const [editingResult, setEditingResult] = useState<EventResult>();
    const list = useRemote<PageData<TrialSummary>>(
        routes.trials.url(competition),
        { page, q: useSearch(q), category_id: category, kind },
    );
    usePanelReady(Boolean(list.data || list.error));
    const detail = useRemote<{
        trial: Trial;
        entries: PageData<Entry & { results_count: number }>;
    }>(trialId ? routes.trial.url({ competition, trial: trialId }) : null, {
        page: entryPage,
    });
    const entry = useRemote<{
        entry: Entry;
        results: PageData<EventResult>;
        legacyPerformances: LegacyPerformance[];
    }>(entryId ? routes.entry.url({ competition, entry: entryId }) : null, {
        page: resultPage,
    });
    const close = () => {
        if (editor) {
            setEditor(undefined);
            return;
        }
        if (entryId) {
            setEntryId(undefined);
            return;
        }
        setTrialId(undefined);
    };
    const trial = detail.data
        ? { ...detail.data.trial, entries: detail.data.entries.data }
        : undefined;
    const openTrial = (id: number) => {
        setTrialId(id);
        setEntryId(undefined);
        setEntryPage(1);
        setEditor(undefined);
    };
    const filter = (setter: (v: string) => void, value: string) => {
        setter(value);
        setPage(1);
    };
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap justify-end gap-2 pt-4">
                {canUpdate && (
                    <>
                        <Button onClick={openEnrollment}>
                            Convocar atletas
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => setEditor('trial-new')}
                        >
                            Añadir prueba
                        </Button>
                    </>
                )}
            </div>
            <FiltersCard>
                <Filters
                    q={q}
                    setQ={(v) => filter(setQ, v)}
                    category={category}
                    setCategory={(v) => filter(setCategory, v)}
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
                        onChange={(v) => filter(setKind, v)}
                    />
                </Filters>
            </FiltersCard>
            <LoadState {...list} />
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {!list.error &&
                    list.data?.data.map((t) => (
                        <RecordSection
                            key={t.id}
                            title={t.name}
                            className="dark:bg-card bg-white"
                            description={`${t.category?.name ?? 'Sin categoría'} · ${t.modality?.name ?? 'Sin modalidad'} · ${t.participation_kind === 'team' ? 'Equipo' : 'Individual'}`}
                        >
                            <p>
                                {formatCount(t.entries_count)} inscritos ·{' '}
                                {formatCount(t.results_count)} resultados
                            </p>
                            <Button
                                variant="outline"
                                onClick={() => openTrial(t.id)}
                            >
                                Ver participaciones
                            </Button>
                        </RecordSection>
                    ))}
            </div>
            {!list.loading && !list.error && list.data?.total === 0 && (
                <p className="text-muted-foreground">
                    No hay pruebas para estos filtros.
                </p>
            )}
            <Pager page={list.data} onPage={setPage} disabled={list.loading} />
            {(trialId || editor === 'trial-new') && (
                <Modal
                    title={
                        editor
                            ? {
                                  'trial-new': 'Añadir prueba',
                                  'trial-edit': 'Editar prueba',
                                  'result-new': 'Registrar resultado',
                                  'result-edit': 'Corregir resultado',
                                  roster: 'Editar nómina',
                                  'team-new': 'Inscribir equipo',
                                  reconcile: 'Vincular declaración previa',
                              }[editor]
                            : entryId
                              ? 'Resultados de la participación'
                              : 'Participaciones de la prueba'
                    }
                    onClose={close}
                >
                    <div className="space-y-4">
                        {editor === 'trial-new' ? (
                            <TrialForm
                                competition={competition}
                                categories={categories}
                                modalities={modalities}
                                onSaved={() => setEditor(undefined)}
                            />
                        ) : (
                            <>
                                <LoadState {...detail} />
                                {!detail.loading && !detail.error && trial && (
                                    <>
                                        {editor === 'team-new' ? (
                                            <RosterEditor
                                                competition={competition}
                                                trial={trial}
                                                teams={teams}
                                                onSaved={() =>
                                                    setEditor(undefined)
                                                }
                                            />
                                        ) : editor === 'trial-edit' ? (
                                            <TrialForm
                                                competition={competition}
                                                categories={categories}
                                                modalities={modalities}
                                                trial={trial}
                                                onSaved={() =>
                                                    setEditor(undefined)
                                                }
                                            />
                                        ) : entryId ? (
                                            <>
                                                <LoadState {...entry} />
                                                {!entry.loading &&
                                                    !entry.error &&
                                                    entry.data && (
                                                        <>
                                                            <h3 className="font-semibold">
                                                                {
                                                                    entry.data
                                                                        .entry
                                                                        .name
                                                                }
                                                            </h3>
                                                            <p className="text-sm">
                                                                Nómina:{' '}
                                                                {entry.data.entry.members
                                                                    .map(
                                                                        (m) =>
                                                                            m.name,
                                                                    )
                                                                    .join(
                                                                        ' · ',
                                                                    )}
                                                            </p>
                                                            {editor ===
                                                                'result-new' ||
                                                            editor ===
                                                                'result-edit' ? (
                                                                <ResultForm
                                                                    key={
                                                                        editor +
                                                                        String(
                                                                            editingResult?.id,
                                                                        )
                                                                    }
                                                                    competition={
                                                                        competition
                                                                    }
                                                                    entry={
                                                                        entry
                                                                            .data
                                                                            .entry
                                                                    }
                                                                    collective={
                                                                        trial.participation_kind ===
                                                                        'team'
                                                                    }
                                                                    result={
                                                                        editor ===
                                                                        'result-edit'
                                                                            ? editingResult
                                                                            : undefined
                                                                    }
                                                                    onSaved={() =>
                                                                        setEditor(
                                                                            undefined,
                                                                        )
                                                                    }
                                                                />
                                                            ) : editor ===
                                                                  'reconcile' &&
                                                              editingResult ? (
                                                                <ReconcileForm
                                                                    competition={
                                                                        competition
                                                                    }
                                                                    entry={
                                                                        entry
                                                                            .data
                                                                            .entry
                                                                    }
                                                                    result={
                                                                        editingResult
                                                                    }
                                                                    performances={
                                                                        entry
                                                                            .data
                                                                            .legacyPerformances
                                                                    }
                                                                    onSaved={() =>
                                                                        setEditor(
                                                                            undefined,
                                                                        )
                                                                    }
                                                                />
                                                            ) : editor ===
                                                              'roster' ? (
                                                                <RosterEditor
                                                                    competition={
                                                                        competition
                                                                    }
                                                                    trial={
                                                                        trial
                                                                    }
                                                                    entry={
                                                                        entry
                                                                            .data
                                                                            .entry
                                                                    }
                                                                    teams={
                                                                        teams
                                                                    }
                                                                    onSaved={() =>
                                                                        setEditor(
                                                                            undefined,
                                                                        )
                                                                    }
                                                                />
                                                            ) : (
                                                                <>
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {canUpdate && (
                                                                            <Button
                                                                                onClick={() => {
                                                                                    setEditingResult(
                                                                                        undefined,
                                                                                    );
                                                                                    setEditor(
                                                                                        'result-new',
                                                                                    );
                                                                                }}
                                                                            >
                                                                                Registrar
                                                                                resultado,
                                                                                fase
                                                                                o
                                                                                intento
                                                                            </Button>
                                                                        )}
                                                                        {canUpdate &&
                                                                            entry
                                                                                .data
                                                                                .results
                                                                                .total ===
                                                                                0 && (
                                                                                <Button
                                                                                    variant="outline"
                                                                                    onClick={() =>
                                                                                        setEditor(
                                                                                            'roster',
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    Editar
                                                                                    nómina
                                                                                </Button>
                                                                            )}
                                                                        <Button
                                                                            variant="ghost"
                                                                            onClick={() =>
                                                                                setEntryId(
                                                                                    undefined,
                                                                                )
                                                                            }
                                                                        >
                                                                            Volver
                                                                            a la
                                                                            prueba
                                                                        </Button>
                                                                    </div>
                                                                    {entry.data.results.data.map(
                                                                        (r) => (
                                                                            <div
                                                                                key={
                                                                                    r.id
                                                                                }
                                                                                className="space-y-2"
                                                                            >
                                                                                <ResultSummary
                                                                                    result={
                                                                                        r
                                                                                    }
                                                                                    members={
                                                                                        entry
                                                                                            .data
                                                                                            ?.entry
                                                                                            .members
                                                                                    }
                                                                                />
                                                                                {canUpdate && (
                                                                                    <div className="flex flex-wrap gap-2">
                                                                                        <Button
                                                                                            size="sm"
                                                                                            variant="outline"
                                                                                            onClick={() => {
                                                                                                setEditingResult(
                                                                                                    r,
                                                                                                );
                                                                                                setEditor(
                                                                                                    'result-edit',
                                                                                                );
                                                                                            }}
                                                                                        >
                                                                                            Corregir
                                                                                            resultado
                                                                                        </Button>
                                                                                        {(entry
                                                                                            .data
                                                                                            ?.legacyPerformances
                                                                                            .length ??
                                                                                            0) >
                                                                                            0 && (
                                                                                            <Button
                                                                                                size="sm"
                                                                                                variant="ghost"
                                                                                                onClick={() => {
                                                                                                    setEditingResult(
                                                                                                        r,
                                                                                                    );
                                                                                                    setEditor(
                                                                                                        'reconcile',
                                                                                                    );
                                                                                                }}
                                                                                            >
                                                                                                Vincular
                                                                                                declaración
                                                                                                previa
                                                                                            </Button>
                                                                                        )}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        ),
                                                                    )}
                                                                    {entry.data
                                                                        .results
                                                                        .total ===
                                                                        0 && (
                                                                        <p>
                                                                            Resultados
                                                                            pendientes.
                                                                        </p>
                                                                    )}
                                                                    <Pager
                                                                        page={
                                                                            entry
                                                                                .data
                                                                                .results
                                                                        }
                                                                        onPage={
                                                                            setResultPage
                                                                        }
                                                                    />
                                                                </>
                                                            )}
                                                        </>
                                                    )}
                                            </>
                                        ) : (
                                            <>
                                                <h3 className="font-semibold">
                                                    {trial.name}
                                                </h3>
                                                {canUpdate && (
                                                    <Button
                                                        variant="outline"
                                                        onClick={() =>
                                                            setEditor(
                                                                'trial-edit',
                                                            )
                                                        }
                                                    >
                                                        Editar prueba
                                                    </Button>
                                                )}
                                                {canUpdate &&
                                                    trial.participation_kind ===
                                                        'team' && (
                                                        <Button
                                                            onClick={() =>
                                                                setEditor(
                                                                    'team-new',
                                                                )
                                                            }
                                                        >
                                                            Inscribir equipo
                                                        </Button>
                                                    )}
                                                {detail.data?.entries.data.map(
                                                    (e) => (
                                                        <div
                                                            key={e.id}
                                                            className="space-y-3 rounded-lg border p-4"
                                                        >
                                                            <h4 className="font-medium">
                                                                {e.name}
                                                            </h4>
                                                            <p className="text-muted-foreground text-sm">
                                                                {e.members
                                                                    .map(
                                                                        (m) =>
                                                                            m.name,
                                                                    )
                                                                    .join(
                                                                        ' · ',
                                                                    )}{' '}
                                                                ·{' '}
                                                                {
                                                                    e.results_count
                                                                }{' '}
                                                                resultados
                                                            </p>
                                                            {e.results.map(
                                                                (r) => (
                                                                    <ResultSummary
                                                                        key={
                                                                            r.id
                                                                        }
                                                                        result={
                                                                            r
                                                                        }
                                                                        members={
                                                                            e.members
                                                                        }
                                                                    />
                                                                ),
                                                            )}
                                                            {e.results
                                                                .length ===
                                                                0 && (
                                                                <p className="text-muted-foreground text-sm">
                                                                    Sin
                                                                    resultado
                                                                    final.
                                                                </p>
                                                            )}
                                                            <Button
                                                                variant="outline"
                                                                onClick={() => {
                                                                    setEntryId(
                                                                        e.id,
                                                                    );
                                                                    setResultPage(
                                                                        1,
                                                                    );
                                                                }}
                                                            >
                                                                Ver intentos y
                                                                fases
                                                            </Button>
                                                        </div>
                                                    ),
                                                )}
                                                <Pager
                                                    page={detail.data?.entries}
                                                    onPage={setEntryPage}
                                                />
                                            </>
                                        )}
                                    </>
                                )}
                            </>
                        )}
                        {editor && editor !== 'trial-new' && (
                            <Button
                                variant="ghost"
                                onClick={() => setEditor(undefined)}
                            >
                                Volver sin guardar
                            </Button>
                        )}
                    </div>
                </Modal>
            )}
        </div>
    );
}
