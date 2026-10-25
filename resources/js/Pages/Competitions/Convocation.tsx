import { RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import routes from '@/routes/competitions/participation';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ParticipantTrials, { TrialDraft } from './ParticipantTrials';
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
    const [drafts, setDrafts] = useState<Record<number, TrialDraft>>({});
    const dirty = Object.keys(drafts).length > 0;
    useEffect(() => {
        if (!dirty) return;
        const unload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', unload);
        const stop = router.on('before', (event) => {
            if (
                event.detail.visit.method === 'get' &&
                !window.confirm(
                    'Hay pruebas sin guardar. ¿Descartar los cambios y salir?',
                )
            )
                event.preventDefault();
        });
        return () => {
            window.removeEventListener('beforeunload', unload);
            stop();
        };
    }, [dirty]);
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
                    <Button onClick={openEnrollment}>Convocar atletas</Button>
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
                {dirty && (
                    <p role="status" className="text-muted-foreground text-sm">
                        Hay cambios pendientes en {Object.keys(drafts).length}{' '}
                        atletas. Se conservan al buscar o cambiar de página.
                    </p>
                )}
                <div className="space-y-3">
                    {!list.error &&
                        list.data?.data.map((p) => (
                            <article
                                key={p.id}
                                aria-label={p.name}
                                className="grid gap-x-4 gap-y-2 rounded-lg border p-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                            >
                                <div className="contents">
                                    <div className="min-w-0">
                                        <h3 className="font-medium">
                                            {p.name}
                                        </h3>
                                        <p className="text-muted-foreground text-sm">
                                            {p.athlete_id
                                                ? (p.category ??
                                                  'Sin categoría')
                                                : `${p.affiliation} · ${p.role}`}{' '}
                                            ·{' '}
                                            {participationStatuses[
                                                p.status as keyof typeof participationStatuses
                                            ] ?? p.status}
                                        </p>
                                    </div>
                                    {canUpdate && (
                                        <Button
                                            size="sm"
                                            className="w-full sm:col-start-2 sm:row-start-1"
                                            onClick={() => setEditing(p)}
                                        >
                                            Editar participación
                                        </Button>
                                    )}
                                </div>
                                {!!p.athlete_id && (
                                    <ParticipantTrials
                                        competition={competition}
                                        participant={p}
                                        draft={drafts[p.id]}
                                        canUpdate={canUpdate}
                                        openResults={openResults}
                                        onSaved={list.retry}
                                        onChange={(draft) =>
                                            setDrafts((current) => {
                                                const next = { ...current };
                                                if (draft) next[p.id] = draft;
                                                else delete next[p.id];
                                                return next;
                                            })
                                        }
                                    />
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
            {canUpdate && (
                <details
                    className="dark:bg-card rounded-lg border bg-white p-4"
                    onToggle={(e) => setStaffOpen(e.currentTarget.open)}
                >
                    <summary className="cursor-pointer font-medium">
                        Personal acompañante
                    </summary>
                    {staffOpen && (
                        <div className="mt-4 space-y-4">
                            <Filters
                                q={staffQ}
                                setQ={(v) => {
                                    setStaffQ(v);
                                    setStaffPage(1);
                                }}
                            />
                            <Button
                                variant="outline"
                                onClick={() => setPerson('new')}
                            >
                                Registrar acompañante
                            </Button>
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
                                            <div className="flex flex-wrap gap-2">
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
                            <Pager
                                page={staff.data}
                                onPage={setStaffPage}
                                disabled={staff.loading}
                            />
                        </div>
                    )}
                </details>
            )}
            {editing && (
                <Modal
                    title={`Participación de ${editing.name}`}
                    onClose={() => setEditing(undefined)}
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
                        onSaved={() => setEditing(undefined)}
                    />
                </Modal>
            )}
            {person && (
                <Modal
                    title={
                        person === 'new'
                            ? 'Registrar acompañante'
                            : `Editar ${person.name}`
                    }
                    onClose={() => setPerson(undefined)}
                >
                    <PersonForm
                        competition={competition}
                        person={person === 'new' ? undefined : person}
                        linkedUsers={linkedUsers}
                        onSaved={() => setPerson(undefined)}
                    />
                </Modal>
            )}
            {calling && (
                <Modal
                    title={`Convocar a ${calling.name}`}
                    onClose={() => setCalling(undefined)}
                >
                    <ParticipantForm
                        competition={competition}
                        athletes={[]}
                        people={[calling]}
                        initialPerson={calling}
                        onSaved={() => setCalling(undefined)}
                    />
                </Modal>
            )}
        </div>
    );
}
