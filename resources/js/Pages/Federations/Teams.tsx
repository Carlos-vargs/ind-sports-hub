import InputError from '@/Components/InputError';
import CategorySelect, {
    SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
    namedOptions,
} from '@/components/sports/choice-field';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCount } from '@/lib/display-number';
import routes from '@/routes/federations/teams';
import { useForm } from '@inertiajs/react';
import { Plus, Search, Users } from 'lucide-react';
import { FormEvent, useId, useState } from 'react';
import {
    Filters,
    LoadState,
    Modal,
    ModalActions,
    PageData,
    Pager,
    PersonCard,
    useRemote,
    useSearch,
} from '../Competitions/participation-ui';
import { AthleteOption, NamedOption, formatDate } from '../Competitions/types';

type Membership = {
    id: number;
    athlete_id: number;
    joined_on: string | null;
    left_on: string | null;
    notes: string | null;
    athlete: AthleteOption & { category: string | null };
};
export type Team = NamedOption & {
    kind: string;
    category_id: number | null;
    modality_id: number | null;
    is_active: boolean;
    category: NamedOption | null;
    modality: NamedOption | null;
    memberships_count: number;
    open_memberships_count: number;
};
function TeamForm({
    federation,
    categories,
    modalities,
    team,
    onSaved,
}: {
    onSaved: () => void;
    federation: number;
    categories: SportsCategory[];
    modalities: NamedOption[];
    team?: Team;
}) {
    const formId = useId();
    const f = useForm({
        name: team?.name ?? '',
        kind: team?.kind ?? 'selection',
        category_id: String(team?.category_id ?? ''),
        modality_id: String(team?.modality_id ?? ''),
        is_active: team?.is_active ?? true,
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (team)
            f.patch(routes.update.url({ federation, team: team.id }), {
                preserveScroll: true,
                onSuccess: onSaved,
            });
        else
            f.post(routes.store.url(federation), {
                preserveScroll: true,
                onSuccess: onSaved,
            });
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            <RecordField
                label="Nombre del grupo nacional"
                value={f.data.name}
                onChange={(v) => f.setData('name', v)}
                error={f.errors.name}
                required
            />
            <ChoiceField
                label="Tipo de grupo"
                value={f.data.kind}
                options={dictionaryOptions({
                    selection: 'Selección',
                    preselection: 'Preselección',
                })}
                onChange={(v) => f.setData('kind', v)}
                error={f.errors.kind}
            />
            <CategorySelect
                federationId={federation}
                categories={categories}
                value={f.data.category_id}
                onChange={(v) => f.setData('category_id', v)}
                disabled={f.processing}
                error={f.errors.category_id}
            />
            <ChoiceField
                labelOptional
                label="Modalidad del grupo"
                value={f.data.modality_id}
                options={namedOptions(
                    modalities.filter(
                        (row) =>
                            row.is_active !== false ||
                            String(row.id) === f.data.modality_id,
                    ),
                )}
                onChange={(v) => f.setData('modality_id', v)}
                error={f.errors.modality_id}
                optional
            />
            <label className="flex items-center gap-2">
                <Checkbox
                    checked={f.data.is_active}
                    onCheckedChange={(checked) =>
                        f.setData('is_active', checked === true)
                    }
                />
                Grupo activo
            </label>
            <ModalActions>
                <Button form={formId} disabled={f.processing}>
                    Guardar grupo
                </Button>
            </ModalActions>
        </form>
    );
}
function MemberForm({
    federation,
    team,
    categories,
    membership,
    onSaved,
}: {
    federation: number;
    team: number;
    categories: SportsCategory[];
    membership?: Membership;
    onSaved: () => void;
}) {
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState<number[]>([]);
    const candidates = useRemote<
        PageData<
            AthleteOption & {
                category: string | null;
                active_membership_id: number | null;
            }
        >
    >(membership ? null : routes.candidates.url({ federation, team }), {
        q: useSearch(q),
        category_id: category,
        page,
    });
    const formId = useId();
    const f = useForm({
        athlete_id: String(membership?.athlete_id ?? ''),
        athlete_ids: [] as number[],
        joined_on: membership?.joined_on ?? '',
        left_on: membership?.left_on ?? '',
        notes: membership?.notes ?? '',
    });
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (membership)
            f.patch(
                routes.memberships.update.url({
                    federation,
                    team,
                    membership: membership.id,
                }),
                { preserveScroll: true, onSuccess: onSaved },
            );
        else {
            f.transform((data) => ({ ...data, athlete_ids: selected }));
            f.post(routes.memberships.bulk.url({ federation, team }), {
                preserveScroll: true,
                onSuccess: onSaved,
            });
        }
    };
    return (
        <form id={formId} onSubmit={submit} className="space-y-4">
            <p className="h-6 text-sm font-medium" aria-live="polite">
                {membership
                    ? `${membership.athlete.first_name} ${membership.athlete.last_name}`
                    : `${selected.length} atletas seleccionados · Máximo 100`}
            </p>
            {!membership && (
                <div className="space-y-4">
                    <Filters
                        q={q}
                        setQ={(value) => {
                            setQ(value);
                            setPage(1);
                        }}
                        category={category}
                        setCategory={(value) => {
                            setCategory(value);
                            setPage(1);
                        }}
                        categories={categories}
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={candidates.loading || f.processing}
                            onClick={() =>
                                setSelected((current) =>
                                    Array.from(
                                        new Set([
                                            ...current,
                                            ...(candidates.data?.data
                                                .filter(
                                                    (athlete) =>
                                                        !athlete.active_membership_id,
                                                )
                                                .map((athlete) => athlete.id) ??
                                                []),
                                        ]),
                                    ).slice(0, 100),
                                )
                            }
                        >
                            Seleccionar visibles
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            disabled={f.processing || !selected.length}
                            onClick={() => setSelected([])}
                        >
                            Quitar seleccionados
                        </Button>
                    </div>
                    <LoadState {...candidates} />
                    <div
                        className="grid min-h-60 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                        aria-busy={candidates.loading}
                    >
                        {!candidates.data &&
                            Array.from({ length: 12 }, (_, index) => (
                                <div
                                    key={index}
                                    aria-hidden="true"
                                    className="dark:bg-card h-52 space-y-3 rounded-lg border bg-white p-4"
                                >
                                    <Skeleton className="size-10 rounded-full" />
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </div>
                            ))}
                        {!candidates.error &&
                            candidates.data?.data.map((athlete) => (
                                <div
                                    key={athlete.id}
                                    className={`h-52 rounded-lg border-2 ${selected.includes(athlete.id) ? 'border-primary' : 'border-transparent'}`}
                                >
                                    <PersonCard
                                        name={`${athlete.first_name} ${athlete.last_name}`}
                                        category={athlete.category}
                                        status={
                                            athlete.active_membership_id
                                                ? 'Ya integra este grupo'
                                                : 'Disponible'
                                        }
                                    >
                                        <label className="flex h-10 items-center gap-2 text-sm">
                                            <Checkbox
                                                name="team-athlete"
                                                checked={selected.includes(
                                                    athlete.id,
                                                )}
                                                disabled={
                                                    !!athlete.active_membership_id ||
                                                    f.processing ||
                                                    candidates.loading ||
                                                    (!selected.includes(
                                                        athlete.id,
                                                    ) &&
                                                        selected.length >= 100)
                                                }
                                                onCheckedChange={() => {
                                                    setSelected((current) =>
                                                        current.includes(
                                                            athlete.id,
                                                        )
                                                            ? current.filter(
                                                                  (id) =>
                                                                      id !==
                                                                      athlete.id,
                                                              )
                                                            : [
                                                                  ...current,
                                                                  athlete.id,
                                                              ],
                                                    );
                                                }}
                                            />
                                            <span className="line-clamp-2">
                                                Seleccionar {athlete.first_name}{' '}
                                                {athlete.last_name}
                                            </span>
                                        </label>
                                    </PersonCard>
                                </div>
                            ))}
                    </div>
                    {!candidates.loading && candidates.data?.total === 0 && (
                        <p className="text-muted-foreground">
                            No hay atletas para estos filtros.
                        </p>
                    )}
                    <Pager
                        page={candidates.data}
                        onPage={setPage}
                        disabled={candidates.loading}
                    />
                </div>
            )}
            <InputError
                message={Object.entries(f.errors)
                    .filter(([key]) => key.startsWith('athlete_id'))
                    .map(([, message]) => message)
                    .join(' ')}
            />
            {membership ? (
                <DateRangePicker
                    id={`${formId}-period`}
                    label="Período de membresía"
                    fromLabel="Inicio · Fecha de ingreso"
                    toLabel="Fin · Fecha de salida"
                    optional
                    value={{ from: f.data.joined_on, to: f.data.left_on }}
                    onChange={({ from, to }) =>
                        f.setData((data) => ({
                            ...data,
                            joined_on: from,
                            left_on: to,
                        }))
                    }
                    errors={{ from: f.errors.joined_on, to: f.errors.left_on }}
                    disabled={f.processing}
                />
            ) : (
                <RecordField
                    optional
                    label="Fecha de ingreso"
                    type="date"
                    value={f.data.joined_on}
                    onChange={(v) => f.setData('joined_on', v)}
                    error={f.errors.joined_on}
                    disabled={f.processing}
                />
            )}
            <RecordField
                optional
                label="Observaciones de membresía"
                type="textarea"
                value={f.data.notes}
                onChange={(v) => f.setData('notes', v)}
                error={f.errors.notes}
            />
            <ModalActions>
                <Button
                    form={formId}
                    disabled={
                        f.processing ||
                        (membership ? !f.data.athlete_id : !selected.length)
                    }
                >
                    {membership ? 'Guardar membresía' : 'Añadir seleccionados'}
                </Button>
            </ModalActions>
        </form>
    );
}
function MemberCards({
    federation,
    team,
    canManage,
    onAdd,
    onEdit,
}: {
    federation: number;
    team: Team;
    canManage: boolean;
    onAdd: () => void;
    onEdit: (member: Membership) => void;
}) {
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const list = useRemote<PageData<Membership>>(
        routes.memberships.index.url({ federation, team: team.id }),
        { q: useSearch(q), status, page },
    );
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p>
                    {formatCount(team.open_memberships_count)} membresías
                    abiertas · {formatCount(team.memberships_count)} registros
                    de historial
                </p>
                {canManage && (
                    <Button onClick={onAdd}>
                        <Plus aria-hidden="true" />
                        Añadir integrantes
                    </Button>
                )}
            </div>
            <Filters
                q={q}
                setQ={(value) => {
                    setQ(value);
                    setPage(1);
                }}
            />
            <ChoiceField
                label="Estado de membresía"
                emptyLabel="Todas las membresías"
                value={status}
                optional
                options={dictionaryOptions({
                    open: 'Abierta',
                    closed: 'Cerrada',
                })}
                onChange={(value) => {
                    setStatus(value);
                    setPage(1);
                }}
            />
            <LoadState {...list} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {!list.data &&
                    Array.from({ length: 12 }, (_, index) => (
                        <div
                            key={index}
                            aria-hidden="true"
                            className="h-80 space-y-4 rounded-lg border p-4"
                        >
                            <Skeleton className="size-10 rounded-full" />
                            <Skeleton className="h-10 w-3/4" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-15 w-full" />
                        </div>
                    ))}
                {!list.error &&
                    list.data?.data.map((member) => (
                        <PersonCard
                            key={member.id}
                            className="h-80"
                            name={`${member.athlete.first_name} ${member.athlete.last_name}`}
                            category={member.athlete.category}
                            status={
                                member.left_on
                                    ? 'Membresía cerrada'
                                    : 'Membresía abierta'
                            }
                        >
                            <p className="text-muted-foreground h-10 text-sm">
                                Ingreso:{' '}
                                {member.joined_on
                                    ? formatDate(member.joined_on)
                                    : 'Sin fecha informada'}
                                {member.left_on &&
                                    ` · Salida: ${formatDate(member.left_on)}`}
                            </p>
                            <p className="mt-2 h-15 text-sm">
                                <span
                                    className="line-clamp-3 break-words whitespace-pre-wrap"
                                    title={member.notes ?? undefined}
                                >
                                    {member.notes ||
                                        'Sin observaciones registradas'}
                                </span>
                            </p>
                            {canManage && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="mt-3"
                                    onClick={() => onEdit(member)}
                                >
                                    Corregir o cerrar membresía
                                </Button>
                            )}
                        </PersonCard>
                    ))}
            </div>
            {!list.loading && !list.error && list.data?.total === 0 && (
                <p className="text-muted-foreground">
                    Sin integrantes para estos filtros.
                </p>
            )}
            <Pager page={list.data} onPage={setPage} disabled={list.loading} />
        </div>
    );
}
export default function Teams({
    federation,
    teams,
    categories,
    modalities,
    canManage,
}: {
    federation: { id: number; name: string; acronym: string };
    teams: Team[];
    categories: SportsCategory[];
    modalities: NamedOption[];
    canManage: boolean;
}) {
    const [q, setQ] = useState('');
    const [kind, setKind] = useState('');
    const [page, setPage] = useState(1);
    const [selectedTeam, setSelectedTeam] = useState<Team>();
    const [membership, setMembership] = useState<Membership>();
    const [view, setView] = useState<
        'new' | 'edit' | 'members' | 'member-new' | 'member-edit'
    >();
    const visible = teams.filter(
        (team) =>
            team.name
                .toLocaleLowerCase()
                .includes(q.trim().toLocaleLowerCase()) &&
            (!kind || team.kind === kind),
    );
    const lastPage = Math.max(1, Math.ceil(visible.length / 12));
    const currentPage = Math.min(page, lastPage);
    const list = {
        data: visible.slice((currentPage - 1) * 12, currentPage * 12),
        total: visible.length,
        current_page: currentPage,
        last_page: lastPage,
    };
    const currentTeam =
        teams.find((team) => team.id === selectedTeam?.id) ?? selectedTeam;
    const close = () => {
        if (view === 'member-new' || view === 'member-edit') setView('members');
        else setView(undefined);
    };
    return (
        <div className="space-y-4">
            {canManage && (
                <div className="flex justify-end">
                    <Button
                        size="sm"
                        type="button"
                        onClick={() => setView('new')}
                    >
                        <Plus aria-hidden="true" />
                        Crear grupo nacional
                    </Button>
                </div>
            )}
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-center gap-2">
                    <h3 className="text-xl font-semibold">Selecciones</h3>
                    <Badge
                        variant="secondary"
                        className="tabular-nums"
                        aria-live="polite"
                    >
                        {visible.length}
                    </Badge>
                </div>
                <div className="grid w-full gap-2 sm:grid-cols-2 lg:w-auto lg:grid-cols-[12rem_16rem]">
                    <Select
                        value={kind || 'all'}
                        onValueChange={(value) => {
                            setKind(value === 'all' ? '' : value);
                            setPage(1);
                        }}
                    >
                        <SelectTrigger
                            className="w-full"
                            aria-label="Tipo de grupo"
                        >
                            <SelectValue placeholder="Tipo de grupo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                Todos los grupos
                            </SelectItem>
                            <SelectItem value="selection">Selección</SelectItem>
                            <SelectItem value="preselection">
                                Preselección
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <div className="relative">
                        <Search
                            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                            aria-hidden="true"
                        />
                        <Input
                            type="search"
                            aria-label="Buscar selecciones"
                            placeholder="Buscar selecciones"
                            className="pl-9"
                            value={q}
                            onChange={(event) => {
                                setQ(event.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {list.data.map((team) => (
                    <RecordSection
                        key={team.id}
                        title={team.name}
                        className="dark:bg-card bg-white"
                        description={`${team.category?.name ?? 'Categoría por confirmar'} · ${team.modality?.name ?? 'Modalidad por confirmar'}`}
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <Users className="size-5" aria-hidden="true" />
                            <Badge variant="outline">
                                {team.kind === 'preselection'
                                    ? 'Preselección'
                                    : 'Selección'}
                            </Badge>
                            <Badge variant="outline">
                                {team.is_active ? 'Activo' : 'Inactivo'}
                            </Badge>
                        </div>
                        <p className="text-sm">
                            {formatCount(team.open_memberships_count)}{' '}
                            membresías abiertas ·{' '}
                            {formatCount(team.memberships_count)} registros de
                            historial
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSelectedTeam(team);
                                    setView('members');
                                }}
                            >
                                Ver integrantes
                            </Button>
                            {canManage && (
                                <Button
                                    variant="ghost"
                                    onClick={() => {
                                        setSelectedTeam(team);
                                        setView('edit');
                                    }}
                                >
                                    Editar grupo
                                </Button>
                            )}
                        </div>
                    </RecordSection>
                ))}
            </div>
            {list.total === 0 && (
                <p className="text-muted-foreground">
                    No hay grupos nacionales para estos filtros.
                </p>
            )}
            <Pager page={list} onPage={setPage} />
            {view && (
                <Modal
                    title={
                        view === 'new'
                            ? 'Crear grupo nacional'
                            : view === 'edit'
                              ? 'Editar grupo nacional'
                              : view === 'members'
                                ? `Integrantes · ${currentTeam?.name ?? ''}`
                                : view === 'member-new'
                                  ? 'Añadir integrantes'
                                  : 'Corregir o cerrar membresía'
                    }
                    onClose={close}
                >
                    {view === 'new' || view === 'edit' ? (
                        <TeamForm
                            key={currentTeam?.id ?? 'new'}
                            federation={federation.id}
                            team={view === 'edit' ? currentTeam : undefined}
                            categories={categories}
                            modalities={modalities}
                            onSaved={() => setView(undefined)}
                        />
                    ) : (
                        currentTeam &&
                        (view === 'members' ? (
                            <MemberCards
                                key={currentTeam.id}
                                federation={federation.id}
                                team={currentTeam}
                                canManage={canManage}
                                onAdd={() => setView('member-new')}
                                onEdit={(member) => {
                                    setMembership(member);
                                    setView('member-edit');
                                }}
                            />
                        ) : (
                            <MemberForm
                                key={view + String(membership?.id)}
                                federation={federation.id}
                                team={currentTeam.id}
                                categories={categories}
                                membership={
                                    view === 'member-edit'
                                        ? membership
                                        : undefined
                                }
                                onSaved={() => setView('members')}
                            />
                        ))
                    )}
                    {(view === 'member-new' || view === 'member-edit') && (
                        <Button
                            type="button"
                            variant="ghost"
                            className="mt-4"
                            onClick={() => setView('members')}
                        >
                            Volver a integrantes
                        </Button>
                    )}
                </Modal>
            )}
        </div>
    );
}
