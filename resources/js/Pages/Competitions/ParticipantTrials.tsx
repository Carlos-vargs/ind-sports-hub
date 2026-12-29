import ResultNotification from '@/components/sports/result-notification';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    selectContentClassName,
    selectItemClassName,
    selectTriggerClassName,
} from '@/components/ui/select-styles';
import { operationKey } from '@/lib/operation-key';
import worksheet from '@/routes/competitions/participants/worksheet';
import participation from '@/routes/competitions/participation';
import trialWorksheet from '@/routes/competitions/trials/worksheet';
import { router, useForm } from '@inertiajs/react';
import { cn } from 'cn';
import { Check, ChevronDown } from 'lucide-react';
import {
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import {
    LoadState,
    Modal,
    ModalActions,
    PageData,
    Pager,
    useRemote,
    useSearch,
} from './participation-ui';
import { ConvokedParticipant, ParticipantTrial, Trial } from './types';
import {
    ResultValues,
    rowChanged,
    rowHasInput,
    trialLabel,
    validateWorksheetRow,
    WorksheetEntry,
    WorksheetRecord,
    WorksheetRow,
    worksheetRow,
} from './worksheet';
import WorksheetRowView from './WorksheetRow';

export default function ParticipantTrials({
    competition,
    participant,
    trial,
    toolbar,
    editor,
    onEditRoster,
    revision = 0,
    canUpdate,
    onSaved,
    openResults,
    onClose,
    onCloseAutoFocus,
}: {
    competition: number;
    participant?: ConvokedParticipant;
    trial?: Trial;
    toolbar?: ReactNode;
    editor?: {
        title: string;
        content: ReactNode;
        onBack: () => void;
        compact?: boolean;
    };
    onEditRoster?: (entry: WorksheetEntry) => void;
    revision?: number;
    canUpdate: boolean;
    onSaved: () => void;
    openResults: () => void;
    onClose: () => void;
    onCloseAutoFocus?: (event: Event) => void;
}) {
    const [selectOpen, setSelectOpen] = useState(false);
    const [q, setQ] = useState('');
    const [page, setPage] = useState(1);
    const [resultPage, setResultPage] = useState(1);
    const searchId = useId();
    const searchRef = useRef<HTMLInputElement>(null);
    const [worksheetSearch, setWorksheetSearch] = useState('');
    const debouncedWorksheetSearch = useSearch(worksheetSearch);
    const sheetUrl = trial
        ? trialWorksheet.index.url({ competition, trial: trial.id })
        : worksheet.index.url({ competition, participant: participant!.id });
    const saveUrl = trial
        ? trialWorksheet.update.url({ competition, trial: trial.id })
        : worksheet.update.url({ competition, participant: participant!.id });
    const sheet = useRemote<
        PageData<WorksheetRecord> & {
            entries: WorksheetEntry[];
        }
    >(
        sheetUrl,
        { page: resultPage, ...(trial ? { q: debouncedWorksheetSearch } : {}) },
        revision,
    );
    const [baseline, setBaseline] = useState<WorksheetEntry[]>();
    const [selected, setSelected] = useState<WorksheetEntry[]>([]);
    const [drafts, setDrafts] = useState<Record<string, WorksheetRow>>({});
    const [resultToDelete, setResultToDelete] = useState<WorksheetRow | null>(
        null,
    );
    const [deletedResults, setDeletedResults] = useState<number[]>([]);
    const [hidden, setHidden] = useState<string[]>([]);
    useEffect(() => {
        if (baseline === undefined && sheet.data) {
            setBaseline(sheet.data.entries);
            setSelected(
                sheet.data.entries.filter(
                    (entry) => entry.participation_kind === 'individual',
                ),
            );
        }
    }, [baseline, sheet.data]);
    const list = useRemote<PageData<Trial>>(
        selectOpen && canUpdate && participant?.status !== 'withdrawn'
            ? participation.trials.url(competition)
            : null,
        { q: useSearch(q), page, kind: 'individual' },
    );
    const teams = (baseline ?? []).filter(
        (entry) => entry.participation_kind === 'team',
    );
    const choices = trial
        ? (sheet.data?.entries ?? [])
        : [...selected, ...teams];
    const original = (baseline ?? []).filter(
        (entry) => entry.participation_kind === 'individual',
    );
    const added = (trial ? [] : selected).filter(
        (entry) => !original.some((old) => old.trial_id === entry.trial_id),
    );
    const removed = (trial ? [] : original).filter(
        (entry) =>
            !selected.some((current) => current.trial_id === entry.trial_id),
    );
    const visible = (row: WorksheetRow) =>
        !hidden.includes(row.key) &&
        (!!trial ||
            !row.entry ||
            row.entry.participation_kind === 'team' ||
            selected.some((entry) => entry.trial_id === row.entry!.trial_id));
    const currentRows = (sheet.data?.data ?? []).map((record) =>
        worksheetRow(record.key, record.entry, record.result, record),
    );
    const newTrials = added.map((entry) =>
        worksheetRow(`trial_${entry.trial_id}`, entry),
    );
    const rows = Array.from(
        new Map(
            [...currentRows, ...Object.values(drafts), ...newTrials].map(
                (row) => [row.key, drafts[row.key] ?? row],
            ),
        ).values(),
    )
        .filter(visible)
        .map((row) => ({
            ...row,
            entry:
                trial && row.entry
                    ? (sheet.data?.entries.find(
                          (entry) => entry.id === row.entry!.id,
                      ) ?? row.entry)
                    : row.entry,
        }));
    const changedRows = Object.values(drafts).filter(
        (row) =>
            visible(row) &&
            !deletedResults.includes(row.resultId ?? 0) &&
            (row.resultId ? rowChanged(row) : rowHasInput(row)),
    );
    const dirty =
        added.length > 0 ||
        removed.length > 0 ||
        changedRows.length > 0 ||
        deletedResults.length > 0;
    const form = useForm({
        request_key: '',
        add_trial_ids: [] as number[],
        remove_trial_ids: [] as number[],
        delete_result_ids: [] as number[],
        rows: {} as Record<
            string,
            ResultValues & {
                id: number | null;
                entry_id: number | null;
                trial_id: number | null;
            }
        >,
    });
    const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
    const [notification, setNotification] = useState<{
        id: number;
        message: string;
    } | null>(null);
    const notificationSequence = useRef(0);
    const notify = useCallback(
        (
            message = 'Revisa los campos señalados. Tus cambios siguen en el borrador.',
        ) => {
            setNotification({ id: ++notificationSequence.current, message });
        },
        [],
    );
    const submitting = useRef(false);
    const activeKeys = new Set(
        rows
            .filter((row) => !deletedResults.includes(row.resultId ?? 0))
            .map((row) => row.key),
    );
    const errors = Object.fromEntries(
        Object.entries({ ...form.errors, ...localErrors }).filter(([key]) => {
            const match = key.match(/^rows\.([^.]+)\./);
            return !match || activeKeys.has(match[1]);
        }),
    ) as Record<string, string>;
    const validateRow = (row: WorksheetRow) => {
        const prefix = `rows.${row.key}.`;
        setLocalErrors((current) => ({
            ...Object.fromEntries(
                Object.entries(current).filter(
                    ([key]) => !key.startsWith(prefix),
                ),
            ),
            ...validateWorksheetRow(row),
        }));
    };
    const clearRowErrors = (key: string) => {
        const prefix = `rows.${key}.`;
        setLocalErrors((current) =>
            Object.fromEntries(
                Object.entries(current).filter(
                    ([field]) => !field.startsWith(prefix),
                ),
            ),
        );
        Object.keys(form.errors)
            .filter((field) => field.startsWith(prefix))
            .forEach((field) =>
                form.clearErrors(field as keyof typeof form.data),
            );
    };
    useEffect(() => {
        const fail = (event: Event) => {
            if (!submitting.current) return;
            event.preventDefault();
            notify(
                'No se pudo confirmar el guardado. Tus cambios siguen en el borrador; vuelve a intentarlo.',
            );
        };
        const invalid = router.on('invalid', fail);
        const exception = router.on('exception', fail);
        return () => {
            invalid();
            exception();
        };
    }, [notify]);
    const busy = form.processing;
    const request = useRef({ fingerprint: '', key: '' });
    const leaving = useRef(false);
    const locked = (entry: ParticipantTrial) =>
        entry.has_results ||
        !!sheet.data?.entries.some(
            (current) =>
                current.trial_id === entry.trial_id && current.has_results,
        );
    const confirmLeave = () =>
        !busy &&
        (!dirty ||
            window.confirm('Hay cambios sin guardar. ¿Descartarlos y salir?'));
    const close = () => {
        if (editor) {
            editor.onBack();
            return;
        }
        if (confirmLeave()) onClose();
    };
    useEffect(() => {
        if (!dirty) return;
        const unload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        const stop = router.on('before', (event) => {
            if (
                !leaving.current &&
                event.detail.visit.method === 'get' &&
                !window.confirm(
                    'Hay cambios sin guardar. ¿Descartarlos y salir?',
                )
            )
                event.preventDefault();
        });
        window.addEventListener('beforeunload', unload);
        return () => {
            window.removeEventListener('beforeunload', unload);
            stop();
        };
    }, [dirty]);
    const toggle = (entry: WorksheetEntry) => {
        if (busy || locked(entry)) return;
        const exists = selected.some(
            (item) => item.trial_id === entry.trial_id,
        );
        if (
            !exists &&
            (participant?.status === 'withdrawn' || selected.length >= 100)
        )
            return;
        setSelected(
            exists
                ? selected.filter((item) => item.trial_id !== entry.trial_id)
                : [...selected, entry],
        );
    };
    const save = () => {
        if (form.processing || submitting.current) return;
        setNotification(null);
        const validation = Object.assign(
            {},
            ...changedRows.map(validateWorksheetRow),
        );
        setLocalErrors(validation);
        if (Object.keys(validation).length) {
            notify();
            return;
        }
        const data = {
            add_trial_ids: added.map((entry) => entry.trial_id),
            remove_trial_ids: removed.map((entry) => entry.trial_id),
            delete_result_ids: deletedResults,
            rows: Object.fromEntries(
                changedRows.map((row) => [
                    row.key,
                    {
                        id: row.resultId,
                        entry_id: row.entry?.id || null,
                        trial_id: row.entry?.trial_id ?? null,
                        ...row.values,
                    },
                ]),
            ),
        };
        const fingerprint = JSON.stringify(data);
        if (request.current.fingerprint !== fingerprint)
            request.current = { fingerprint, key: operationKey() };
        form.transform(() => ({ ...data, request_key: request.current.key }));
        submitting.current = true;
        form.patch(saveUrl, {
            preserveScroll: true,
            onError: (errors) =>
                notify(
                    Object.entries(errors).find(
                        ([key]) => !key.startsWith('rows.'),
                    )?.[1],
                ),
            onFinish: () => {
                submitting.current = false;
            },
            onSuccess: () => {
                leaving.current = true;
                onSaved();
                onClose();
            },
        });
    };
    const navigateOptions = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Tab') {
            setSelectOpen(false);
            return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key))
            return;
        if (
            event.target instanceof HTMLInputElement &&
            ['Home', 'End'].includes(event.key)
        )
            return;
        const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
                '[role="option"]:not([disabled])',
            ),
        );
        if (!items.length) return;
        event.preventDefault();
        const current = items.indexOf(
            document.activeElement as HTMLButtonElement,
        );
        const next =
            event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? items.length - 1
                  : event.key === 'ArrowDown'
                    ? (current + 1) % items.length
                    : current < 0
                      ? items.length - 1
                      : (current - 1 + items.length) % items.length;
        items[next].focus();
    };
    return (
        <Modal
            notifications={
                notification && (
                    <ResultNotification
                        key={notification.id}
                        message={notification.message}
                    />
                )
            }
            title={
                editor?.title ??
                (trial ? trial.name : `Pruebas de ${participant!.name}`)
            }
            description={
                editor?.compact
                    ? 'Selecciona los integrantes y guarda la nómina al terminar.'
                    : trial
                      ? 'Completa los resultados de los atletas o equipos inscritos. Guarda los cambios al terminar.'
                      : 'Selecciona las pruebas y completa los resultados en la tabla. Guarda todos los cambios al terminar.'
            }
            size={editor?.compact ? 'compact' : 'wide'}
            onClose={close}
            onCloseAutoFocus={onCloseAutoFocus}
        >
            {resultToDelete && (
                <ResultDeleteConfirmation
                    row={resultToDelete}
                    onCancel={() => setResultToDelete(null)}
                    onConfirm={() => {
                        const row = resultToDelete;
                        if (busy || !row.resultId || !row.canDeleteResult)
                            return;
                        clearRowErrors(row.key);
                        setDrafts((current) => ({
                            ...current,
                            [row.key]: row,
                        }));
                        setDeletedResults((current) => [
                            ...current,
                            row.resultId!,
                        ]);
                        setResultToDelete(null);
                    }}
                />
            )}
            {editor && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <Button variant="outline" onClick={editor.onBack}>
                            Volver a resultados
                        </Button>
                    </div>
                    {editor.content}
                </div>
            )}
            <div className="space-y-4" hidden={!!editor}>
                <LoadState {...sheet} />
                {baseline !== undefined && (
                    <>
                        {!trial &&
                            participant &&
                            canUpdate &&
                            participant.status !== 'withdrawn' && (
                                <div className="space-y-2">
                                    <label
                                        htmlFor={searchId}
                                        className="text-sm font-medium"
                                    >
                                        Inscribir en pruebas
                                    </label>
                                    <Popover
                                        open={selectOpen}
                                        onOpenChange={setSelectOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <button
                                                id={searchId}
                                                type="button"
                                                role="combobox"
                                                aria-haspopup="listbox"
                                                aria-expanded={selectOpen}
                                                aria-controls={`${searchId}-options`}
                                                aria-label="Inscribir en pruebas"
                                                className={
                                                    selectTriggerClassName
                                                }
                                                disabled={busy}
                                            >
                                                <span className="min-w-0 truncate">
                                                    {selected.length
                                                        ? `${selected.length} ${selected.length === 1 ? 'prueba seleccionada' : 'pruebas seleccionadas'}`
                                                        : 'Seleccionar pruebas'}
                                                </span>
                                                <ChevronDown className="text-muted-foreground size-4" />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            align="start"
                                            role="region"
                                            aria-label="Selector de pruebas"
                                            className={cn(
                                                selectContentClassName,
                                                'max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] overflow-y-auto p-2',
                                            )}
                                            onKeyDown={navigateOptions}
                                            onFocusOutside={(event) =>
                                                event.preventDefault()
                                            }
                                            onOpenAutoFocus={(event) => {
                                                event.preventDefault();
                                                searchRef.current?.focus();
                                            }}
                                        >
                                            <Input
                                                ref={searchRef}
                                                aria-label="Buscar prueba"
                                                placeholder="Buscar prueba…"
                                                value={q}
                                                onChange={(e) => {
                                                    setQ(e.target.value);
                                                    setPage(1);
                                                }}
                                            />
                                            <LoadState {...list} />
                                            <div
                                                id={`${searchId}-options`}
                                                role="listbox"
                                                aria-label="Pruebas individuales"
                                                aria-multiselectable="true"
                                                aria-busy={list.loading || busy}
                                                className="my-2 max-h-56 space-y-1 overflow-y-auto"
                                            >
                                                {!list.error &&
                                                    list.data?.data.map((t) => {
                                                        const trial: WorksheetEntry =
                                                            selected.find(
                                                                (s) =>
                                                                    s.trial_id ===
                                                                    t.id,
                                                            ) ??
                                                                original.find(
                                                                    (entry) =>
                                                                        entry.trial_id ===
                                                                        t.id,
                                                                ) ?? {
                                                                    id: 0,
                                                                    trial_id:
                                                                        t.id,
                                                                    name: t.name,
                                                                    category:
                                                                        t
                                                                            .category
                                                                            ?.name ??
                                                                        null,
                                                                    modality:
                                                                        t
                                                                            .modality
                                                                            ?.name ??
                                                                        null,
                                                                    participation_kind:
                                                                        'individual',
                                                                    has_results: false,
                                                                    entry_name:
                                                                        participant!
                                                                            .name,
                                                                    members: [
                                                                        {
                                                                            id: participant!
                                                                                .id,
                                                                            name: participant!
                                                                                .name,
                                                                        },
                                                                    ],
                                                                };
                                                        const checked =
                                                            selected.some(
                                                                (s) =>
                                                                    s.trial_id ===
                                                                    t.id,
                                                            );
                                                        const protectedTrial =
                                                            locked(trial);
                                                        return (
                                                            <button
                                                                key={t.id}
                                                                type="button"
                                                                role="option"
                                                                aria-selected={
                                                                    checked
                                                                }
                                                                disabled={
                                                                    busy ||
                                                                    list.loading ||
                                                                    protectedTrial ||
                                                                    (selected.length >=
                                                                        100 &&
                                                                        !checked)
                                                                }
                                                                className={cn(
                                                                    selectItemClassName,
                                                                    'cursor-pointer gap-2 pr-2',
                                                                )}
                                                                onClick={() =>
                                                                    toggle(
                                                                        trial,
                                                                    )
                                                                }
                                                            >
                                                                <Check
                                                                    aria-hidden="true"
                                                                    className={cn(
                                                                        'size-4 shrink-0',
                                                                        !checked &&
                                                                            'invisible',
                                                                    )}
                                                                />
                                                                <span className="min-w-0">
                                                                    {trialLabel(
                                                                        trial,
                                                                    )}
                                                                    {protectedTrial && (
                                                                        <span className="text-muted-foreground block text-xs">
                                                                            Con
                                                                            resultados;
                                                                            no
                                                                            se
                                                                            puede
                                                                            quitar
                                                                        </span>
                                                                    )}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                            </div>
                                            {!list.loading &&
                                                !list.error &&
                                                list.data?.total === 0 && (
                                                    <p className="text-muted-foreground p-2 text-sm">
                                                        No hay pruebas
                                                        individuales para esta
                                                        búsqueda.
                                                    </p>
                                                )}
                                            {list.data &&
                                                list.data.last_page > 1 && (
                                                    <Pager
                                                        page={list.data}
                                                        onPage={setPage}
                                                        disabled={
                                                            list.loading || busy
                                                        }
                                                    />
                                                )}
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            )}

                        {participant?.status === 'withdrawn' && canUpdate && (
                            <p className="text-muted-foreground text-sm">
                                Reactiva al atleta para agregar pruebas.
                            </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="font-medium">
                                Pruebas y resultados
                            </h3>
                            <div className="ml-auto flex items-center justify-end gap-2">
                                {trial && toolbar}
                                {canUpdate && (
                                    <Button
                                        disabled={busy || !choices.length}
                                        onClick={() => {
                                            const row = worksheetRow(
                                                `new_${operationKey()}`,
                                                null,
                                            );
                                            setDrafts((current) => ({
                                                ...current,
                                                [row.key]: row,
                                            }));
                                        }}
                                    >
                                        Agregar resultado
                                    </Button>
                                )}
                            </div>
                        </div>
                        {trial && (
                            <>
                                <Input
                                    aria-label="Buscar atleta o equipo inscrito"
                                    placeholder="Buscar atleta o equipo"
                                    value={worksheetSearch}
                                    onChange={(event) => {
                                        setWorksheetSearch(event.target.value);
                                        setResultPage(1);
                                    }}
                                />
                            </>
                        )}
                        <div className="relative max-w-full overflow-x-auto rounded-lg border">
                            <table
                                className="w-full min-w-[956px] table-fixed text-sm sm:min-w-[992px]"
                                aria-label={
                                    trial
                                        ? 'Hoja de resultados de la prueba'
                                        : 'Hoja de resultados del atleta'
                                }
                            >
                                <thead className="bg-muted/50">
                                    <tr>
                                        {[
                                            trial
                                                ? 'Atleta o equipo'
                                                : 'Prueba',
                                            'Fase',
                                            'Intento (opcional)',
                                            'Marca (opcional)',
                                            'Unidad',
                                            'Posición (opcional)',
                                            'Final',
                                            'Medalla (opcional)',
                                            'Acciones',
                                        ].map((title, i) => (
                                            <th
                                                key={title}
                                                scope="col"
                                                className={cn(
                                                    'border-r border-b p-1 text-left text-xs font-medium last:border-r-0',
                                                    [
                                                        'w-40 sm:w-55',
                                                        'w-32',
                                                        'w-16',
                                                        'w-22',
                                                        'w-16',
                                                        'w-16',
                                                        'w-12',
                                                        'w-28',
                                                        'w-32 sm:w-26 [@media(pointer:coarse)]:w-32!',
                                                    ][i],
                                                    i === 0 &&
                                                        'bg-background dark:bg-card sticky left-0 z-20 border-r',
                                                )}
                                            >
                                                {title}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((row, index) => (
                                        <WorksheetRowView
                                            key={row.key}
                                            row={row}
                                            number={index + 1}
                                            entryMode={!!trial}
                                            onEditRoster={
                                                trial &&
                                                onEditRoster &&
                                                row.entry &&
                                                !row.entry.has_results
                                                    ? () =>
                                                          onEditRoster(
                                                              row.entry!,
                                                          )
                                                    : undefined
                                            }
                                            entries={choices}
                                            canUpdate={canUpdate}
                                            disabled={busy}
                                            errors={errors}
                                            pendingDelete={deletedResults.includes(
                                                row.resultId ?? 0,
                                            )}
                                            onDelete={() => {
                                                if (
                                                    !row.resultId ||
                                                    !row.canDeleteResult ||
                                                    busy
                                                )
                                                    return;
                                                setResultToDelete(row);
                                            }}
                                            onUndoDelete={() =>
                                                setDeletedResults((current) =>
                                                    current.filter(
                                                        (id) =>
                                                            id !== row.resultId,
                                                    ),
                                                )
                                            }
                                            onValidate={() => validateRow(row)}
                                            onChange={(next) => {
                                                const validation =
                                                    validateWorksheetRow(next);
                                                const changed = Object.keys(
                                                    next.values,
                                                ).filter(
                                                    (field) =>
                                                        next.values[
                                                            field as keyof ResultValues
                                                        ] !==
                                                        row.values[
                                                            field as keyof ResultValues
                                                        ],
                                                );
                                                if (next.entry !== row.entry)
                                                    changed.push(
                                                        'trial_id',
                                                        'entry_id',
                                                        'recognized_participant_id',
                                                    );
                                                if (changed.includes('mark'))
                                                    changed.push('unit');
                                                if (
                                                    changed.includes('is_final')
                                                )
                                                    changed.push('medal');
                                                for (const field of changed) {
                                                    const key = `rows.${next.key}.${field}`;
                                                    form.clearErrors(
                                                        key as keyof typeof form.data,
                                                    );
                                                    setLocalErrors(
                                                        (current) => {
                                                            const updated = {
                                                                ...current,
                                                            };
                                                            if (
                                                                current[key] &&
                                                                validation[key]
                                                            )
                                                                updated[key] =
                                                                    validation[
                                                                        key
                                                                    ];
                                                            else
                                                                delete updated[
                                                                    key
                                                                ];
                                                            return updated;
                                                        },
                                                    );
                                                }
                                                setDrafts((current) => ({
                                                    ...current,
                                                    [next.key]: next,
                                                }));
                                            }}
                                            onRemove={() => {
                                                clearRowErrors(row.key);
                                                setHidden((current) => [
                                                    ...current,
                                                    row.key,
                                                ]);
                                            }}
                                            onRemoveTrial={
                                                !trial &&
                                                row.entry &&
                                                row.entry.participation_kind ===
                                                    'individual' &&
                                                !locked(row.entry)
                                                    ? () => toggle(row.entry!)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                    {!rows.length && (
                                        <tr>
                                            <td
                                                colSpan={9}
                                                className="text-muted-foreground p-4"
                                            >
                                                Selecciona una prueba para
                                                comenzar.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <Pager
                            page={sheet.data}
                            onPage={setResultPage}
                            disabled={sheet.loading || busy}
                        />
                        {!trial && teams.length > 0 && (
                            <div className="flex justify-end">
                                <Button
                                    variant="link"
                                    disabled={busy}
                                    onClick={() => {
                                        if (confirmLeave()) {
                                            leaving.current = true;
                                            onClose();
                                            openResults();
                                        }
                                    }}
                                >
                                    Gestionar equipos en Pruebas y resultados
                                </Button>
                            </div>
                        )}
                        {canUpdate && !editor && (
                            <ModalActions>
                                <span
                                    role="status"
                                    className="text-muted-foreground mr-auto self-center text-sm"
                                >
                                    {dirty
                                        ? trial
                                            ? `${changedRows.length} resultados pendientes, ${deletedResults.length} eliminaciones`
                                            : `${added.length} altas, ${removed.length} bajas y ${changedRows.length} resultados pendientes, ${deletedResults.length} eliminaciones`
                                        : 'Sin cambios pendientes'}
                                </span>
                                <Button
                                    variant="outline"
                                    disabled={busy}
                                    onClick={close}
                                >
                                    Cerrar
                                </Button>
                                <Button
                                    disabled={
                                        busy ||
                                        !dirty ||
                                        sheet.loading ||
                                        !!sheet.error
                                    }
                                    data-worksheet-save
                                    onClick={save}
                                >
                                    {busy ? 'Guardando…' : 'Guardar cambios'}
                                </Button>
                            </ModalActions>
                        )}
                    </>
                )}
            </div>
        </Modal>
    );
}

function ResultDeleteConfirmation({
    row,
    onCancel,
    onConfirm,
}: {
    row: WorksheetRow;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    const cancelRef = useRef<HTMLButtonElement>(null);
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onCancel();
            }}
        >
            <DialogContent
                role="alertdialog"
                showCloseButton={false}
                onPointerDownOutside={(event) => event.preventDefault()}
                onOpenAutoFocus={(event) => {
                    event.preventDefault();
                    cancelRef.current?.focus();
                }}
                className="bg-background text-foreground fixed top-1/2 left-1/2 z-60 max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-lg border p-5 shadow-lg outline-none"
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    requestAnimationFrame(() => {
                        const element = document.querySelector(
                            `[data-row-key="${row.key}"]`,
                        );
                        element
                            ?.querySelector<HTMLButtonElement>(
                                'button[aria-label="Deshacer eliminación"], button[aria-label="Eliminar resultado"]',
                            )
                            ?.focus();
                    });
                }}
            >
                <DialogTitle className="text-lg font-semibold">
                    Eliminar resultado
                </DialogTitle>
                <DialogDescription asChild>
                    <div className="text-muted-foreground space-y-3 text-sm [overflow-wrap:anywhere]">
                        <p>
                            ¿Eliminar el resultado de{' '}
                            <strong className="text-foreground">
                                {row.entry
                                    ? trialLabel(row.entry)
                                    : 'esta prueba'}{' '}
                                · {row.values.phase || 'Sin fase'}
                            </strong>
                            ?
                        </p>
                        {row.entry?.participation_kind === 'team' && (
                            <p>
                                Este resultado es compartido por el equipo{' '}
                                {row.entry.entry_name}; la eliminación afecta a
                                todos sus integrantes.
                            </p>
                        )}
                        <p>
                            Se eliminará al guardar los cambios. La inscripción
                            se conservará y podrás deshacer esta selección antes
                            de guardar.
                        </p>
                    </div>
                </DialogDescription>
                <div className="flex flex-wrap justify-end gap-2">
                    <Button
                        ref={cancelRef}
                        variant="outline"
                        onClick={onCancel}
                    >
                        Cancelar
                    </Button>
                    <Button variant="destructive" onClick={onConfirm}>
                        Eliminar resultado
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
