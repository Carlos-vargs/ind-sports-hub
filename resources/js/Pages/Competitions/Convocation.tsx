import { RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import routes from '@/routes/competitions/participation';
import { ListChecks, MoreHorizontal, Pencil } from 'lucide-react';
import { useRef, useState } from 'react';
import ParticipantTrials from './ParticipantTrials';
import { ParticipantForm, PersonForm } from './RecordForms';
import { usePanelReady } from './panel-loading';
import {
    Filters,
    LoadState,
    Modal,
    PageData,
    Pager,
    PersonCard,
    useRemote,
    useSearch,
} from './participation-ui';
import {
    ConvokedParticipant,
    NamedOption,
    Participant,
    Person,
    participationStatuses,
} from './types';

export default function Convocation({
    competition,
    categories,
    linkedUsers,
    counts,
    canUpdate,
    openEnrollment,
    openResults,
}: {
    competition: number;
    categories: NamedOption[];
    linkedUsers: NamedOption[];
    counts: Record<string, number>;
    canUpdate: boolean;
    openEnrollment: () => void;
    openResults: () => void;
}) {
    const actionTrigger = useRef<HTMLButtonElement | null>(null);
    const restoreActionFocus = (event: Event) => {
        event.preventDefault();
        actionTrigger.current?.focus();
    };
    const [trialsParticipant, setTrialsParticipant] =
        useState<ConvokedParticipant>();
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [staffOpen, setStaffOpen] = useState(false);
    const [staffQ, setStaffQ] = useState('');
    const [staffPage, setStaffPage] = useState(1);
    const [editing, setEditing] = useState<Participant>();
    const [person, setPerson] = useState<Person | 'new'>();
    const [calling, setCalling] = useState<Person>();
    const list = useRemote<PageData<ConvokedParticipant>>(
        routes.participants.url(competition),
        { q: useSearch(q), category_id: category, status, page },
    );
    usePanelReady(Boolean(list.data || list.error));
    const staff = useRemote<PageData<Person>>(
        canUpdate && staffOpen ? routes.people.url(competition) : null,
        { q: useSearch(staffQ), page: staffPage },
    );
    const filter = (setter: (value: string) => void, value: string) => {
        setter(value);
        setPage(1);
    };
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-3 text-sm">
                    {Object.entries(participationStatuses).map(
                        ([key, label]) => (
                            <span key={key}>
                                <strong>{counts[key] ?? 0}</strong> {label}
                            </span>
                        ),
                    )}
                </div>
                {canUpdate && (
                    <div className="ml-auto flex flex-wrap justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setStaffOpen(true)}
                        >
                            Personal acompañante
                        </Button>
                        <Button onClick={openEnrollment}>
                            Convocar atletas
                        </Button>
                    </div>
                )}
            </div>
            <RecordSection
                title="Convocatoria"
                className="dark:bg-card bg-white"
            >
                <Filters
                    q={q}
                    setQ={(v) => filter(setQ, v)}
                    category={category}
                    setCategory={(v) => filter(setCategory, v)}
                    categories={categories}
                    status={status}
                    setStatus={(v) => filter(setStatus, v)}
                />
                <LoadState {...list} />
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),17.5rem))] items-start gap-3">
                    {!list.error &&
                        list.data?.data.map((p) => (
                            <article
                                key={p.id}
                                aria-label={p.name}
                                className="flex min-w-0 flex-col gap-2 rounded-lg border p-3"
                            >
                                <div className="flex min-w-0 items-center gap-2">
                                    <h3
                                        className="line-clamp-1 min-w-0 flex-1 font-medium"
                                        title={p.name}
                                    >
                                        {p.name}
                                    </h3>
                                    {(p.athlete_id || canUpdate) && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="bg-muted/60 hover:bg-muted size-9 shrink-0"
                                                    aria-label={`Acciones de ${p.name}`}
                                                    onFocus={(event) => {
                                                        actionTrigger.current =
                                                            event.currentTarget;
                                                    }}
                                                >
                                                    <MoreHorizontal className="size-5" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {!!p.athlete_id && (
                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            setTrialsParticipant(
                                                                p,
                                                            )
                                                        }
                                                    >
                                                        <ListChecks className="size-4" />
                                                        Pruebas
                                                    </DropdownMenuItem>
                                                )}
                                                {canUpdate && (
                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            setEditing(p)
                                                        }
                                                    >
                                                        <Pencil className="size-4" />
                                                        Editar participación
                                                    </DropdownMenuItem>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                                <dl className="space-y-1 text-sm">
                                    {p.athlete_id ? (
                                        <>
                                            <div className="flex min-w-0 gap-1.5">
                                                <dt className="text-muted-foreground shrink-0">
                                                    Categoría:
                                                </dt>
                                                <dd
                                                    className="line-clamp-1 min-w-0"
                                                    title={
                                                        p.category ?? undefined
                                                    }
                                                >
                                                    {p.category ||
                                                        'Sin categoría'}
                                                </dd>
                                            </div>
                                            <div className="flex min-w-0 gap-1.5">
                                                <dt className="text-muted-foreground shrink-0">
                                                    Disciplina:
                                                </dt>
                                                <dd
                                                    className="line-clamp-1 min-w-0"
                                                    title={
                                                        p.discipline ??
                                                        undefined
                                                    }
                                                >
                                                    {p.discipline ||
                                                        'Sin disciplina'}
                                                </dd>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex min-w-0 gap-1.5">
                                            <dt className="text-muted-foreground shrink-0">
                                                Personal:
                                            </dt>
                                            <dd className="line-clamp-1 min-w-0">
                                                {[p.role, p.affiliation]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </dd>
                                        </div>
                                    )}
                                    <div className="flex min-w-0 gap-1.5">
                                        <dt className="text-muted-foreground shrink-0">
                                            Estado:
                                        </dt>
                                        <dd>
                                            {participationStatuses[p.status] ??
                                                p.status}
                                        </dd>
                                    </div>
                                </dl>
                                {!!p.athlete_id && (
                                    <p className="border-t pt-2 text-sm font-medium">
                                        Pruebas:{' '}
                                        {
                                            new Set(
                                                p.entries.map(
                                                    (entry) => entry.trial_id,
                                                ),
                                            ).size
                                        }
                                    </p>
                                )}
                            </article>
                        ))}
                </div>
                {!list.loading && !list.error && list.data?.total === 0 && (
                    <p className="text-muted-foreground">
                        No hay participantes para estos filtros.
                    </p>
                )}
                <Pager
                    page={list.data}
                    onPage={setPage}
                    disabled={list.loading}
                />
            </RecordSection>
            {trialsParticipant && (
                <ParticipantTrials
                    competition={competition}
                    participant={
                        list.data?.data.find(
                            (p) => p.id === trialsParticipant.id,
                        ) ?? trialsParticipant
                    }
                    canUpdate={canUpdate}
                    openResults={openResults}
                    onSaved={list.retry}
                    onClose={() => setTrialsParticipant(undefined)}
                    onCloseAutoFocus={restoreActionFocus}
                />
            )}
            {canUpdate && staffOpen && (
                <Modal
                    title={
                        person
                            ? person === 'new'
                                ? 'Registrar acompañante'
                                : `Editar ${person.name}`
                            : calling
                              ? `Convocar a ${calling.name}`
                              : 'Personal acompañante'
                    }
                    onClose={() => {
                        setStaffOpen(false);
                        setPerson(undefined);
                        setCalling(undefined);
                    }}
                >
                    {person ? (
                        <>
                            <Button
                                variant="ghost"
                                onClick={() => setPerson(undefined)}
                            >
                                Volver al personal
                            </Button>
                            <PersonForm
                                competition={competition}
                                person={person === 'new' ? undefined : person}
                                linkedUsers={linkedUsers}
                                onSaved={() => {
                                    setPerson(undefined);
                                    staff.retry();
                                }}
                            />
                        </>
                    ) : calling ? (
                        <>
                            <Button
                                variant="ghost"
                                onClick={() => setCalling(undefined)}
                            >
                                Volver al personal
                            </Button>
                            <ParticipantForm
                                competition={competition}
                                athletes={[]}
                                people={[calling]}
                                initialPerson={calling}
                                onSaved={() => {
                                    setCalling(undefined);
                                    list.retry();
                                    staff.retry();
                                }}
                            />
                        </>
                    ) : (
                        <div className="space-y-4">
                            <Filters
                                q={staffQ}
                                setQ={(v) => {
                                    setStaffQ(v);
                                    setStaffPage(1);
                                }}
                            />
                            <div className="flex justify-end">
                                <Button
                                    variant="outline"
                                    onClick={() => setPerson('new')}
                                >
                                    Registrar acompañante
                                </Button>
                            </div>
                            <LoadState {...staff} />
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {!staff.error &&
                                    staff.data?.data.map((p) => (
                                        <PersonCard
                                            key={p.id}
                                            name={p.name}
                                            category={p.affiliation}
                                            status={p.role}
                                        >
                                            <div className="flex flex-wrap justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setCalling(p)
                                                    }
                                                >
                                                    Convocar
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => setPerson(p)}
                                                >
                                                    Editar personal
                                                </Button>
                                            </div>
                                        </PersonCard>
                                    ))}
                            </div>
                            {!staff.loading &&
                                !staff.error &&
                                staff.data?.total === 0 && (
                                    <p className="text-muted-foreground text-sm">
                                        No hay acompañantes para esta búsqueda.
                                    </p>
                                )}
                            <Pager
                                page={staff.data}
                                onPage={setStaffPage}
                                disabled={staff.loading}
                            />
                        </div>
                    )}
                </Modal>
            )}
            {editing && (
                <Modal
                    title={`Participación de ${editing.name}`}
                    onClose={() => setEditing(undefined)}
                    onCloseAutoFocus={restoreActionFocus}
                >
                    <ParticipantForm
                        key={editing.id}
                        competition={competition}
                        participant={editing}
                        athletes={
                            editing.athlete_id
                                ? [
                                      {
                                          id: editing.athlete_id,
                                          first_name: editing.name,
                                          last_name: '',
                                      },
                                  ]
                                : []
                        }
                        people={
                            editing.person_id
                                ? [
                                      {
                                          id: editing.person_id,
                                          name: editing.name,
                                          affiliation:
                                              editing.affiliation ?? '',
                                          role: editing.role,
                                      },
                                  ]
                                : []
                        }
                        onSaved={() => {
                            setEditing(undefined);
                            list.retry();
                        }}
                    />
                </Modal>
            )}
        </div>
    );
}
