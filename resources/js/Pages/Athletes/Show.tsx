import { SavedDocument } from '@/components/sports/document-upload';
import EventResults, {
    EventResultSummary,
} from '@/components/sports/event-results';
import { RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { groupByYear } from '@/lib/athlete-profile';
import { formatDate } from '@/lib/display-date';
import athletesRoutes from '@/routes/athletes';
import routes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Download, Pencil } from 'lucide-react';
import { type AthleteAchievement } from './Partials/AthleteAchievements';
import AthleteCharts from './Partials/AthleteCharts';
import AthleteSeasons, { type AthleteSeason } from './Partials/AthleteSeasons';

type Athlete = {
    id: number;
    first_name: string;
    last_name: string;
    discipline: string;
    category: string | null;
    status: 'active' | 'inactive';
    age: number | null;
    birth_date: string | null;
    sex: string | null;
    department: string | null;
    from_school_sport: boolean | null;
    academy: string | null;
    has_passport: boolean | null;
    is_high_performance: boolean | null;
};
const knownBoolean = (value: boolean | null) =>
    value === null ? 'Sin registrar' : value ? 'Sí' : 'No';

export default function Show({
    athlete,
    federation,
    history,
    seasons,
    canUpdate,
    canViewFederation,
    identification,
    eventResults,
    memberships,
    canViewEvents,
}: {
    athlete: Athlete;
    federation: { id: number; name: string; acronym: string };
    history: AthleteAchievement[];
    eventResults: EventResultSummary[];
    canViewEvents: boolean;
    memberships: {
        id: number;
        joined_on: string | null;
        left_on: string | null;
        team: { name: string; kind: string };
    }[];
    seasons: AthleteSeason[];
    canUpdate: boolean;
    canViewFederation: boolean;
    identification: {
        identification_type: string | null;
        type_label: string;
        document_types: Record<string, string>;
        identity_number: string | null;
        documents: SavedDocument[];
    } | null;
}) {
    const name = `${athlete.first_name} ${athlete.last_name}`;
    return (
        <AppLayout title={name}>
            <Head title={name} />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-wrap justify-between gap-3">
                    <Button variant="ghost" asChild>
                        <Link href={athletesRoutes.index.url()}>
                            Directorio de atletas
                        </Link>
                    </Button>
                    <div className="ml-auto flex flex-wrap justify-end gap-2">
                        {canViewFederation && (
                            <Button variant="outline" asChild>
                                <Link href={routes.show.url(federation.id)}>
                                    <ArrowLeft />
                                    Volver a {federation.acronym}
                                </Link>
                            </Button>
                        )}
                        {canUpdate && (
                            <Button variant="outline" asChild>
                                <Link
                                    href={routes.athletes.edit.url({
                                        federation: federation.id,
                                        athlete: athlete.id,
                                    })}
                                >
                                    <Pencil />
                                    Editar atleta
                                </Link>
                            </Button>
                        )}
                        <Button variant="outline" asChild>
                            <a
                                href={routes.athletes.pdf.url({
                                    federation: federation.id,
                                    athlete: athlete.id,
                                })}
                            >
                                <Download />
                                Descargar PDF
                            </a>
                        </Button>
                    </div>
                </div>
                <div>
                    <h2 className="text-2xl font-semibold break-words">
                        {name}
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        {federation.name}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <Badge
                            variant={
                                athlete.status === 'active'
                                    ? 'success'
                                    : athlete.status === 'inactive'
                                      ? 'secondary'
                                      : 'outline'
                            }
                        >
                            {athlete.status === 'active'
                                ? 'Activo'
                                : athlete.status === 'inactive'
                                  ? 'Inactivo'
                                  : 'Estado sin registrar'}
                        </Badge>
                        {athlete.is_high_performance === true && (
                            <Badge variant="info">Alto rendimiento</Badge>
                        )}
                        <Badge variant="outline">{athlete.discipline}</Badge>
                        {athlete.category && (
                            <Badge variant="outline">{athlete.category}</Badge>
                        )}
                    </div>
                </div>
                <div
                    className={`grid items-start gap-6 ${identification ? 'lg:grid-cols-12' : ''}`}
                >
                    <div
                        className={
                            identification ? 'min-w-0 lg:col-span-8' : 'min-w-0'
                        }
                    >
                        <RecordSection title="Información deportiva">
                            <dl className="grid gap-5 sm:grid-cols-2">
                                {[
                                    ['Disciplina', athlete.discipline],
                                    ['Categoría', athlete.category],
                                    ['Academia', athlete.academy],
                                    [
                                        'Sexo',
                                        athlete.sex
                                            ? (
                                                  {
                                                      male: 'Masculino',
                                                      female: 'Femenino',
                                                      other: 'Otro',
                                                  } as Record<string, string>
                                              )[athlete.sex]
                                            : null,
                                    ],
                                    [
                                        'Fecha de nacimiento',
                                        formatDate(
                                            athlete.birth_date,
                                            'Sin registrar',
                                        ),
                                    ],
                                    [
                                        'Alto rendimiento',
                                        knownBoolean(
                                            athlete.is_high_performance,
                                        ),
                                    ],
                                    [
                                        'Departamento o región',
                                        athlete.department,
                                    ],
                                    [
                                        athlete.birth_date
                                            ? 'Edad calculada'
                                            : 'Edad registrada',
                                        athlete.age == null
                                            ? null
                                            : String(athlete.age),
                                    ],
                                    [
                                        'Proviene del deporte escolar',
                                        knownBoolean(athlete.from_school_sport),
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-muted-foreground text-sm">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 break-words">
                                            {value ?? 'Sin registrar'}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </RecordSection>
                    </div>
                    {identification && (
                        <div className="min-w-0 lg:col-span-4">
                            <RecordSection title="Identificación y documentos">
                                <dl>
                                    <dt className="text-muted-foreground text-sm">
                                        Tipo de identificación
                                    </dt>
                                    <dd className="mt-1 break-words">
                                        {identification.type_label}
                                        {identification.identification_type ===
                                            'identity' && (
                                            <span className="block">
                                                Número de cédula:{' '}
                                                {identification.identity_number ??
                                                    'Sin registrar'}
                                            </span>
                                        )}
                                    </dd>
                                </dl>
                                {identification.documents.length ? (
                                    identification.documents.map((doc) => (
                                        <a
                                            key={doc.id}
                                            href={doc.url}
                                            className="text-primary block break-words underline underline-offset-4"
                                        >
                                            {identification.document_types[
                                                doc.type
                                            ] ?? 'Documento'}
                                            : descargar {doc.name}
                                        </a>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground text-sm">
                                        No hay archivos registrados.
                                    </p>
                                )}
                            </RecordSection>
                        </div>
                    )}
                </div>
                <AthleteCharts history={history} seasons={seasons} />
                <div className="grid items-start gap-6 xl:grid-cols-2">
                    <AthleteSeasons
                        seasons={seasons}
                        categories={[]}
                        federationId={federation.id}
                        athleteId={athlete.id}
                        readonly
                    />
                    <RecordSection
                        title="Historial anual de rendimiento"
                        description="Rankings, medallas y logros del historial manual, agrupados por año."
                        className="min-w-0"
                    >
                        {history.length ? (
                            groupByYear(history).map(([year, records]) => (
                                <section key={year} className="space-y-3">
                                    <h3 className="font-semibold tabular-nums">
                                        {year}
                                    </h3>
                                    {records.map((record) => (
                                        <article
                                            key={record.id}
                                            className="min-w-0 space-y-4 rounded-lg border p-4"
                                        >
                                            <div className="flex flex-wrap gap-2">
                                                {record.scope && (
                                                    <Badge variant="outline">
                                                        {{
                                                            municipal:
                                                                'Municipal',
                                                            departmental:
                                                                'Departamental',
                                                            regional:
                                                                'Regional territorial',
                                                            national:
                                                                'Nacional',
                                                            international:
                                                                'Internacional',
                                                        }[record.scope] ??
                                                            record.scope}
                                                    </Badge>
                                                )}
                                                {record.federation_id != null &&
                                                    record.federation_id !==
                                                        federation.id && (
                                                        <Badge variant="secondary">
                                                            Federación anterior
                                                        </Badge>
                                                    )}
                                            </div>
                                            <dl className="grid gap-4 sm:grid-cols-2">
                                                {[
                                                    [
                                                        'Ranking nacional',
                                                        record.national_ranking,
                                                    ],
                                                    [
                                                        'Ranking internacional',
                                                        record.international_ranking,
                                                    ],
                                                ].map(([label, value]) => (
                                                    <div key={label}>
                                                        <dt className="text-muted-foreground text-sm">
                                                            {label}
                                                        </dt>
                                                        <dd className="mt-1 break-words whitespace-pre-wrap">
                                                            {value ??
                                                                'Sin registrar'}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                            <dl className="bg-muted/40 grid grid-cols-3 gap-3 rounded-md p-3 text-sm">
                                                {[
                                                    ['Oro', record.gold_medals],
                                                    [
                                                        'Plata',
                                                        record.silver_medals,
                                                    ],
                                                    [
                                                        'Bronce',
                                                        record.bronze_medals,
                                                    ],
                                                ].map(([label, value]) => (
                                                    <div key={label}>
                                                        <dt className="text-muted-foreground">
                                                            {label}
                                                        </dt>
                                                        <dd className="mt-1 font-medium tabular-nums">
                                                            {value ??
                                                                'Sin registrar'}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                            <dl className="space-y-3 text-sm">
                                                {[
                                                    [
                                                        'Logros deportivos',
                                                        record.achievements,
                                                    ],
                                                    [
                                                        'Resultados',
                                                        record.results,
                                                    ],
                                                ].map(([label, value]) => (
                                                    <div key={label}>
                                                        <dt className="text-muted-foreground">
                                                            {label}
                                                        </dt>
                                                        <dd className="mt-1 break-words whitespace-pre-wrap">
                                                            {value ??
                                                                'Sin registrar'}
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </article>
                                    ))}
                                </section>
                            ))
                        ) : (
                            <p className="text-muted-foreground text-sm">
                                Todavía no hay registros anuales.
                            </p>
                        )}
                    </RecordSection>
                </div>
                <RecordSection title="Selecciones y preselecciones">
                    <ul className="space-y-3">
                        {memberships.map((m) => (
                            <li key={m.id}>
                                <strong>{m.team.name}</strong>
                                <p className="text-muted-foreground text-sm">
                                    Ingreso:{' '}
                                    {formatDate(
                                        m.joined_on,
                                        'Sin fecha informada',
                                    )}{' '}
                                    ·{' '}
                                    {m.left_on
                                        ? `Salida: ${formatDate(m.left_on)}`
                                        : 'Membresía abierta'}
                                </p>
                            </li>
                        ))}
                    </ul>
                    {!memberships.length && (
                        <p className="text-muted-foreground">
                            Sin membresías registradas.
                        </p>
                    )}
                </RecordSection>
                <EventResults
                    results={eventResults}
                    canViewEvents={canViewEvents}
                />
            </div>
        </AppLayout>
    );
}
