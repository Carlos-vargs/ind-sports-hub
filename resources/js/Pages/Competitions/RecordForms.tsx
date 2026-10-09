import InputError from '@/Components/InputError';
import CategorySelect, {
    SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
    namedOptions,
} from '@/components/sports/choice-field';
import { RecordField } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import routes from '@/routes/competitions';
import { useForm } from '@inertiajs/react';
import { FormEvent, useId } from 'react';
import { ModalActions } from './participation-ui';
import {
    AthleteOption,
    Entry,
    EventResult,
    Expense,
    LegacyPerformance,
    NamedOption,
    Participant,
    Person,
    TeamOption,
    Trial,
    medals,
    outcomes,
    participationStatuses,
} from './types';

export function PersonForm({
    competition,
    person,
    linkedUsers,
    onSaved,
}: {
    competition: number;
    onSaved?: () => void;
    person?: Person;
    linkedUsers: NamedOption[];
}) {
    const formId = useId();
    const f = useForm({
        name: person?.name ?? '',
        affiliation: person?.affiliation ?? '',
        role: person?.role ?? '',
        user_id: person?.user_id?.toString() ?? '',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (person)
            f.patch(
                routes.people.update.url({ competition, person: person.id }),
                { preserveScroll: true, onSuccess: onSaved },
            );
        else
            f.post(routes.people.store.url(competition), {
                preserveScroll: true,
                onSuccess: () => {
                    f.reset();
                    onSaved?.();
                },
            });
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            <RecordField
                label="Nombre del acompañante"
                value={f.data.name}
                onChange={(v) => f.setData('name', v)}
                error={f.errors.name}
                required
            />
            <RecordField
                label="Afiliación (IND o federación)"
                value={f.data.affiliation}
                onChange={(v) => f.setData('affiliation', v)}
                error={f.errors.affiliation}
                required
            />
            <RecordField
                label="Función del acompañante"
                value={f.data.role}
                onChange={(v) => f.setData('role', v)}
                error={f.errors.role}
                required
            />
            <ChoiceField
                labelOptional
                label="Cuenta vinculada"
                optional
                options={linkedUsers.map((u) => ({
                    value: String(u.id),
                    label: u.name,
                }))}
                value={f.data.user_id}
                onChange={(v) => f.setData('user_id', v)}
                error={f.errors.user_id}
            />
            <ModalActions>
                <Button form={formId} disabled={f.processing}>
                    Guardar persona
                </Button>
            </ModalActions>
        </form>
    );
}

export function ParticipantForm({
    competition,
    athletes,
    people,
    participant,
    initialPerson,
    onSaved,
}: {
    competition: number;
    onSaved?: () => void;
    athletes: AthleteOption[];
    people: Person[];
    participant?: Participant;
    initialPerson?: Person;
}) {
    const formId = useId();
    const f = useForm({
        athlete_id: String(participant?.athlete_id ?? ''),
        person_id: String(participant?.person_id ?? initialPerson?.id ?? ''),
        role: participant?.role ?? initialPerson?.role ?? 'Atleta',
        status: participant?.status ?? 'called',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (participant)
            f.patch(
                routes.participants.update.url({
                    competition,
                    participant: participant.id,
                }),
                { preserveScroll: true, onSuccess: onSaved },
            );
        else
            f.post(routes.participants.store.url(competition), {
                preserveScroll: true,
                onSuccess: () => {
                    f.reset();
                    onSaved?.();
                },
            });
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            <ChoiceField
                labelOptional={!!f.data.person_id}
                label="Atleta"
                value={f.data.athlete_id}
                options={athletes.map((a) => ({
                    value: String(a.id),
                    label: `${a.first_name} ${a.last_name}`,
                }))}
                optional
                disabled={!!participant || f.processing}
                onChange={(v) =>
                    f.setData({
                        ...f.data,
                        athlete_id: v,
                        person_id: '',
                        role: 'Atleta',
                    })
                }
                error={f.errors.athlete_id}
            />
            <ChoiceField
                labelOptional={!!f.data.athlete_id}
                label="Personal acompañante"
                value={f.data.person_id}
                options={namedOptions(people)}
                optional
                disabled={!!participant || f.processing}
                onChange={(v) =>
                    f.setData({
                        ...f.data,
                        person_id: v,
                        athlete_id: '',
                        role:
                            people.find((p) => String(p.id) === v)?.role ?? '',
                    })
                }
                error={f.errors.person_id}
            />
            <RecordField
                required
                label="Función en esta actividad"
                value={f.data.role}
                onChange={(v) => f.setData('role', v)}
                error={f.errors.role}
                disabled={!!f.data.athlete_id}
            />
            <ChoiceField
                label="Participación"
                value={f.data.status}
                options={dictionaryOptions(participationStatuses)}
                onChange={(v) => f.setData('status', v)}
                error={f.errors.status}
            />
            <ModalActions>
                <Button form={formId} disabled={f.processing}>
                    Guardar convocatoria
                </Button>
            </ModalActions>
        </form>
    );
}

export function TrialForm({
    competition,
    categories,
    modalities,
    trial,
    onSaved,
}: {
    competition: number;
    onSaved?: () => void;
    categories: SportsCategory[];
    modalities: NamedOption[];
    trial?: Trial;
}) {
    const formId = useId();
    const f = useForm({
        name: trial?.name ?? '',
        category_id: String(trial?.category_id ?? ''),
        modality_id: String(trial?.modality_id ?? ''),
        participation_kind: trial?.participation_kind ?? 'individual',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (trial)
            f.patch(
                routes.trials.update.url({ competition, trial: trial.id }),
                { preserveScroll: true, onSuccess: onSaved },
            );
        else
            f.post(routes.trials.store.url(competition), {
                preserveScroll: true,
                onSuccess: () => {
                    f.reset();
                    onSaved?.();
                },
            });
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            <RecordField
                label="Nombre de la prueba"
                value={f.data.name}
                onChange={(v) => f.setData('name', v)}
                error={f.errors.name}
                required
            />
            <CategorySelect
                federationId={0}
                categories={categories}
                value={f.data.category_id}
                onChange={(value) => f.setData('category_id', value)}
                disabled={f.processing}
                error={f.errors.category_id}
                allowCreate={false}
            />
            <ChoiceField
                labelOptional
                label="Modalidad de la prueba"
                value={f.data.modality_id}
                options={namedOptions(
                    modalities.filter(
                        (row) =>
                            row.is_active !== false ||
                            String(row.id) === f.data.modality_id,
                    ),
                )}
                onChange={(v) => f.setData('modality_id', v)}
                optional
                error={f.errors.modality_id}
            />
            <ChoiceField
                label="Tipo de participación"
                value={f.data.participation_kind}
                options={dictionaryOptions({
                    individual: 'Individual',
                    team: 'Equipo',
                })}
                onChange={(v) =>
                    f.setData('participation_kind', v as 'individual' | 'team')
                }
                error={f.errors.participation_kind}
                disabled={!!trial?.entries.length}
            />
            <ModalActions>
                <Button form={formId} disabled={f.processing}>
                    Guardar prueba
                </Button>
            </ModalActions>
        </form>
    );
}

export function EntryForm({
    competition,
    trial,
    participants,
    teams,
    entry,
    onSaved,
}: {
    competition: number;
    onSaved?: () => void;
    trial: Trial;
    participants: Participant[];
    teams: TeamOption[];
    entry?: Entry;
}) {
    const formId = useId();
    const f = useForm({
        competition_trial_id: String(trial.id),
        national_team_id: String(entry?.national_team_id ?? ''),
        name: entry?.name ?? '',
        participant_ids:
            entry?.members.map((m) => m.competition_participant_id) ??
            ([] as number[]),
    });
    const available = participants.filter(
        (p) => p.athlete_id && p.status !== 'withdrawn',
    );
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (entry)
            f.patch(
                routes.entries.update.url({ competition, entry: entry.id }),
                { preserveScroll: true, onSuccess: onSaved },
            );
        else
            f.post(routes.entries.store.url(competition), {
                preserveScroll: true,
                onSuccess: () => {
                    f.reset();
                    onSaved?.();
                },
            });
    };
    const selectTeam = (value: string) => {
        const team = teams.find((t) => String(t.id) === value);
        const ids = new Set(
            team?.memberships
                .filter((m) => !m.left_on)
                .map((m) => m.athlete_id),
        );
        f.setData({
            ...f.data,
            national_team_id: value,
            name: team?.name ?? f.data.name,
            participant_ids: value
                ? available
                      .filter((p) => ids.has(p.athlete_id as number))
                      .map((p) => p.id)
                : f.data.participant_ids,
        });
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            {trial.participation_kind === 'team' && (
                <ChoiceField
                    labelOptional
                    label="Selección de referencia"
                    value={f.data.national_team_id}
                    options={namedOptions(teams)}
                    onChange={selectTeam}
                    optional
                    error={f.errors.national_team_id}
                />
            )}
            <RecordField
                label="Nombre del atleta o equipo inscrito"
                value={f.data.name}
                onChange={(v) => f.setData('name', v)}
                error={f.errors.name}
                required
            />
            <fieldset className="space-y-2">
                <legend className="mb-2 font-medium">
                    Nómina de esta participación
                </legend>
                {available.map((p) => (
                    <label key={p.id} className="flex items-center gap-2">
                        <input
                            type={
                                trial.participation_kind === 'individual'
                                    ? 'radio'
                                    : 'checkbox'
                            }
                            name={`entry-${entry?.id ?? 'new'}-${trial.id}`}
                            checked={f.data.participant_ids.includes(p.id)}
                            onChange={(e) =>
                                f.setData(
                                    'participant_ids',
                                    trial.participation_kind === 'individual'
                                        ? [p.id]
                                        : e.target.checked
                                          ? [...f.data.participant_ids, p.id]
                                          : f.data.participant_ids.filter(
                                                (id) => id !== p.id,
                                            ),
                                )
                            }
                        />
                        {p.name}
                    </label>
                ))}
                {!available.length && (
                    <p className="text-muted-foreground">
                        Primero convoca a los atletas de esta actividad.
                    </p>
                )}
            </fieldset>
            <InputError
                message={
                    f.errors.participant_ids ??
                    (f.errors as Record<string, string>)['participant_ids.0']
                }
            />
            <ModalActions>
                <Button
                    form={formId}
                    disabled={f.processing || !available.length}
                >
                    Guardar participación
                </Button>
            </ModalActions>
        </form>
    );
}

export function ResultForm({
    competition,
    entry,
    result,
    collective,
    onSaved,
}: {
    competition: number;
    onSaved?: () => void;
    entry: Entry;
    collective: boolean;
    result?: EventResult;
}) {
    const formId = useId();
    const f = useForm({
        competition_entry_id: String(entry.id),
        recognized_participant_id: String(
            result?.recognized_participant_id ?? '',
        ),
        phase: result?.phase ?? '',
        attempt: String(result?.attempt ?? ''),
        position: String(result?.position ?? ''),
        mark: result?.mark ?? '',
        unit: result?.unit ?? '',
        score: result?.score ?? '',
        opponent_score: result?.opponent_score ?? '',
        opponent: result?.opponent ?? '',
        opponent_representation: result?.opponent_representation ?? '',
        outcome: result?.outcome ?? '',
        is_final: result?.is_final ?? false,
        medal: result?.medal ?? '',
        notes: result?.notes ?? '',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (result)
            f.patch(
                routes.results.update.url({ competition, result: result.id }),
                { preserveScroll: true, onSuccess: onSaved },
            );
        else
            f.post(routes.results.store.url(competition), {
                preserveScroll: true,
                onSuccess: () => {
                    f.reset();
                    onSaved?.();
                },
            });
    };
    const fields = [
        ['phase', 'Fase'],
        ['attempt', 'Intento'],
        ['position', 'Posición'],
        ['mark', 'Marca'],
        ['unit', 'Unidad de la marca'],
        ['score', 'Puntuación propia'],
        ['opponent_score', 'Puntuación rival'],
        ['opponent', 'Rival'],
        ['opponent_representation', 'Representación del rival'],
    ] as const;
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(([key, label]) => (
                    <RecordField
                        optional={
                            key !== 'phase' &&
                            !(key === 'unit' && !!f.data.mark)
                        }
                        key={key}
                        label={label}
                        value={f.data[key]}
                        onChange={(v) => f.setData(key, v)}
                        error={f.errors[key]}
                        required={
                            key === 'phase' || (key === 'unit' && !!f.data.mark)
                        }
                    />
                ))}
            </div>
            {collective && (
                <ChoiceField
                    labelOptional
                    label="Reconocimiento individual dentro del equipo"
                    value={f.data.recognized_participant_id}
                    options={entry.members.map((m) => ({
                        value: String(m.competition_participant_id),
                        label: m.name,
                    }))}
                    onChange={(v) => f.setData('recognized_participant_id', v)}
                    optional
                    error={f.errors.recognized_participant_id}
                />
            )}
            <ChoiceField
                labelOptional
                label="Desenlace"
                value={f.data.outcome}
                options={dictionaryOptions(outcomes)}
                onChange={(v) => f.setData('outcome', v)}
                optional
                error={f.errors.outcome}
            />
            <label className="flex items-center gap-2">
                <Checkbox
                    checked={f.data.is_final}
                    onCheckedChange={(checked) =>
                        f.setData({
                            ...f.data,
                            is_final: checked === true,
                            medal: checked === true ? f.data.medal : '',
                        })
                    }
                />
                Resultado o premio final
            </label>
            <ChoiceField
                labelOptional
                label="Medalla"
                value={f.data.medal}
                options={dictionaryOptions(medals)}
                onChange={(v) => f.setData('medal', v)}
                optional
                disabled={!f.data.is_final}
                error={f.errors.medal}
            />
            <RecordField
                optional
                label="Observaciones del resultado"
                type="textarea"
                value={f.data.notes}
                onChange={(v) => f.setData('notes', v)}
                error={f.errors.notes}
            />
            <ModalActions>
                <Button form={formId} disabled={f.processing}>
                    Guardar resultado
                </Button>
            </ModalActions>
        </form>
    );
}

export function ExpenseForm({
    competition,
    expense,
}: {
    competition: number;
    expense?: Expense;
}) {
    const formId = useId();
    const f = useForm({
        concept: expense?.concept ?? '',
        amount: expense?.amount ?? '',
        currency: expense?.currency ?? 'NIO',
        kind: expense?.kind ?? 'executed',
        notes: expense?.notes ?? '',
        reason: '',
        lock_version: expense?.lock_version ?? 0,
        budget_allocation_id: expense?.budget_allocation_id ?? null,
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (expense)
            f.patch(
                routes.expenses.update.url({
                    competition,
                    expense: expense.id,
                }),
                { preserveScroll: true },
            );
        else
            f.post(routes.expenses.store.url(competition), {
                preserveScroll: true,
                onSuccess: () => f.reset(),
            });
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            {expense && (
                <RecordField
                    label="Motivo de corrección"
                    value={f.data.reason}
                    onChange={(reason) => f.setData('reason', reason)}
                    error={f.errors.reason}
                    required
                />
            )}
            <RecordField
                label="Concepto del gasto"
                value={f.data.concept}
                onChange={(v) => f.setData('concept', v)}
                error={f.errors.concept}
                required
            />
            <RecordField
                label="Importe"
                type="money"
                value={f.data.amount}
                onChange={(v) => f.setData('amount', v)}
                error={f.errors.amount}
                required
            />
            <ChoiceField
                label="Moneda"
                value={f.data.currency}
                options={dictionaryOptions({
                    NIO: 'NIO · C$',
                    USD: 'USD · US$',
                })}
                onChange={(v) => f.setData('currency', v)}
                error={f.errors.currency}
            />
            <ChoiceField
                label="Naturaleza del gasto"
                value={f.data.kind}
                options={dictionaryOptions({
                    executed: 'Ejecutado',
                    planned: 'Presupuestado',
                })}
                onChange={(v) => f.setData('kind', v)}
                error={f.errors.kind}
            />
            <RecordField
                optional
                label="Observaciones del gasto"
                type="textarea"
                value={f.data.notes}
                onChange={(v) => f.setData('notes', v)}
                error={f.errors.notes}
            />
            <ModalActions>
                <Button form={formId} disabled={f.processing}>
                    Guardar gasto
                </Button>
            </ModalActions>
        </form>
    );
}

export function ReconcileForm({
    competition,
    entry,
    result,
    performances,
    onSaved,
}: {
    competition: number;
    onSaved?: () => void;
    entry: Entry;
    result: EventResult;
    performances: LegacyPerformance[];
}) {
    const formId = useId();
    const f = useForm({ performance_id: '' });
    const options = performances.filter((p) =>
        entry.members.some((m) => m.athlete_id === p.athlete_id),
    );
    if (!options.length) return null;
    return (
        <form
            id={formId}
            className="space-y-3"
            onSubmit={(e) => {
                e.preventDefault();
                f.post(
                    routes.results.reconcile.url({
                        competition,
                        result: result.id,
                    }),
                    { preserveScroll: true, onSuccess: onSaved },
                );
            }}
        >
            <p className="text-muted-foreground text-sm">
                Vincula únicamente una declaración que represente este mismo
                logro. Su conteo previo se sustituirá por el resultado del
                evento.
            </p>
            <ChoiceField
                label="Declaración previa del expediente"
                value={f.data.performance_id}
                options={options.map((p) => ({
                    value: String(p.id),
                    label: `${p.athlete.first_name} ${p.athlete.last_name}: ${p.achievements ?? p.results ?? 'Declaración'}`,
                }))}
                onChange={(v) => f.setData('performance_id', v)}
                error={f.errors.performance_id}
            />
            <ModalActions>
                <Button
                    form={formId}
                    variant="outline"
                    disabled={f.processing || !f.data.performance_id}
                >
                    Vincular declaración previa
                </Button>
            </ModalActions>
        </form>
    );
}
