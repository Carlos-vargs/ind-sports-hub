import InputError from '@/Components/InputError';
import CategorySelect, {
    type SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
import DocumentUpload, {
    type SavedDocument,
} from '@/components/sports/document-upload';
import {
    RecordField,
    RecordSection,
    UnknownBoolean,
} from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { fieldLabel } from '@/lib/field-label';
import federationRoutes from '@/routes/federations';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';
import AthleteAchievements, {
    type AthleteAchievement,
} from './AthleteAchievements';
import AthleteSeasons, { type AthleteSeason } from './AthleteSeasons';

export type DepartmentOption = { value: string; label: string };
export type EditableAthlete = {
    id: number;
    first_name: string;
    last_name: string;
    discipline: string;
    category: string | null;
    category_id: number | null;
    is_high_performance: boolean | null;
    seasons: AthleteSeason[];
    status: 'active' | 'inactive';
    age: number | null;
    birth_date: string | null;
    sex: string | null;
    department: string | null;
    identity_number: string | null;
    from_school_sport: boolean | null;
    academy: string | null;
    has_passport: boolean | null;
    documents: SavedDocument[];
    history: AthleteAchievement[];
};
export default function AthleteForm({
    federationId,
    athlete,
    departments,
    categories,
    documentTypes,
}: {
    federationId: number;
    athlete?: EditableAthlete;
    departments: DepartmentOption[];
    categories: SportsCategory[];
    documentTypes: Record<string, string>;
}) {
    const form = useForm({
        first_name: athlete?.first_name ?? '',
        last_name: athlete?.last_name ?? '',
        discipline: athlete?.discipline ?? '',
        category_id: String(athlete?.category_id ?? ''),
        is_high_performance:
            athlete?.is_high_performance ?? (null as boolean | null),
        status: athlete?.status ?? ('active' as 'active' | 'inactive'),
        age: String(athlete?.age ?? ''),
        birth_date: athlete?.birth_date ?? '',
        sex: athlete?.sex ?? '',
        department: athlete?.department ?? '',
        identity_number: athlete?.identity_number ?? '',
        academy: athlete?.academy ?? '',
        has_passport: athlete?.has_passport ?? (null as boolean | null),
        from_school_sport:
            athlete?.from_school_sport ?? (null as boolean | null),
        documents: Object.fromEntries(
            Object.keys(documentTypes).map((key) => [key, null]),
        ) as Record<string, File | null>,
    });
    const { data, setData, errors, processing, progress } = form;
    const fieldError = (key: string) => (errors as Record<string, string>)[key];
    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        form.transform((values) => ({
            ...values,
            ...(athlete ? { _method: 'patch' } : {}),
        }));
        form.post(
            athlete
                ? federationRoutes.athletes.update.url({
                      federation: federationId,
                      athlete: athlete.id,
                  })
                : federationRoutes.athletes.store.url(federationId),
            { forceFormData: true },
        );
    };
    return (
        <div className="space-y-6">
            {athlete && (
                <AthleteAchievements
                    federationId={federationId}
                    athleteId={athlete.id}
                    history={athlete.history}
                    categories={categories}
                />
            )}
            {athlete && (
                <AthleteSeasons
                    seasons={athlete.seasons}
                    categories={categories}
                    federationId={federationId}
                    athleteId={athlete.id}
                />
            )}
            <form noValidate className="space-y-6" onSubmit={submit}>
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <RecordSection title="Identificación del atleta">
                            <div className="grid gap-5 md:grid-cols-2">
                                <RecordField
                                    label="Nombres"
                                    value={data.first_name}
                                    onChange={(v) => setData('first_name', v)}
                                    error={errors.first_name}
                                    maxLength={100}
                                    required
                                    disabled={processing}
                                />
                                <RecordField
                                    label="Apellidos"
                                    value={data.last_name}
                                    onChange={(v) => setData('last_name', v)}
                                    error={errors.last_name}
                                    maxLength={100}
                                    required
                                    disabled={processing}
                                />
                                <RecordField
                                    optional
                                    label="Fecha de nacimiento"
                                    dateProfile="birth"
                                    type="date"
                                    value={data.birth_date}
                                    onChange={(v) => setData('birth_date', v)}
                                    error={errors.birth_date}
                                    disabled={processing}
                                />
                                <ChoiceField
                                    labelOptional
                                    label="Sexo"
                                    value={data.sex}
                                    options={dictionaryOptions({
                                        male: 'Masculino',
                                        female: 'Femenino',
                                        other: 'Otro',
                                    })}
                                    onChange={(v) => setData('sex', v)}
                                    error={errors.sex}
                                    optional
                                    disabled={processing}
                                />
                                <RecordField
                                    optional={!data.birth_date}
                                    label={
                                        data.birth_date
                                            ? 'Edad calculada desde el nacimiento'
                                            : 'Edad registrada'
                                    }
                                    value={data.age}
                                    type="number"
                                    onChange={(v) => setData('age', v)}
                                    error={errors.age}
                                    disabled={processing || !!data.birth_date}
                                />
                                <RecordField
                                    optional
                                    label="Cédula"
                                    value={data.identity_number}
                                    onChange={(v) =>
                                        setData('identity_number', v)
                                    }
                                    error={errors.identity_number}
                                    maxLength={100}
                                    disabled={processing}
                                />
                                <div className="space-y-2">
                                    <Label htmlFor="athlete-department">
                                        {fieldLabel(
                                            'Departamento o región',
                                            true,
                                        )}
                                    </Label>
                                    <Select
                                        value={data.department || 'unknown'}
                                        disabled={processing}
                                        onValueChange={(v) =>
                                            setData(
                                                'department',
                                                v === 'unknown' ? '' : v,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="athlete-department"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.department,
                                            )}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="unknown">
                                                Sin registrar
                                            </SelectItem>
                                            {departments.map((d) => (
                                                <SelectItem
                                                    key={d.value}
                                                    value={d.value}
                                                >
                                                    {d.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.department} />
                                </div>
                                <UnknownBoolean
                                    optional
                                    label="¿Dispone de pasaporte?"
                                    value={data.has_passport}
                                    onChange={(v) => setData('has_passport', v)}
                                    error={errors.has_passport}
                                    disabled={processing}
                                />
                            </div>
                        </RecordSection>
                        <RecordSection title="Información deportiva">
                            <div className="grid gap-5 md:grid-cols-2">
                                <RecordField
                                    label="Disciplina"
                                    value={data.discipline}
                                    onChange={(v) => {
                                        setData('discipline', v);
                                        setData('category_id', '');
                                    }}
                                    error={errors.discipline}
                                    maxLength={100}
                                    required
                                    disabled={processing}
                                />
                                <CategorySelect
                                    categories={categories}
                                    federationId={federationId}
                                    discipline={data.discipline}
                                    value={data.category_id}
                                    onChange={(v) => setData('category_id', v)}
                                    error={errors.category_id}
                                    disabled={processing}
                                />
                            </div>
                            <RecordField
                                optional
                                label="Academia"
                                value={data.academy}
                                onChange={(v) => setData('academy', v)}
                                error={errors.academy}
                                disabled={processing}
                            />
                            <UnknownBoolean
                                optional
                                label="¿Proviene del deporte escolar?"
                                value={data.from_school_sport}
                                onChange={(v) =>
                                    setData('from_school_sport', v)
                                }
                                error={errors.from_school_sport}
                                disabled={processing}
                            />
                        </RecordSection>
                        {Object.entries(documentTypes).map(([type, title]) => (
                            <DocumentUpload
                                key={type}
                                title={title}
                                file={data.documents[type]}
                                saved={athlete?.documents.find(
                                    (doc) => doc.type === type,
                                )}
                                error={fieldError(`documents.${type}`)}
                                disabled={processing}
                                onChange={(file) =>
                                    setData('documents', {
                                        ...data.documents,
                                        [type]: file,
                                    })
                                }
                            />
                        ))}
                        {fieldError('documents') && (
                            <p className="text-destructive text-sm">
                                {fieldError('documents')}
                            </p>
                        )}
                    </div>
                    <aside className="space-y-6 lg:col-span-4">
                        <RecordSection title="Estado deportivo">
                            <UnknownBoolean
                                optional
                                label="¿Atleta de alto rendimiento?"
                                value={data.is_high_performance}
                                onChange={(v) =>
                                    setData('is_high_performance', v)
                                }
                                error={errors.is_high_performance}
                                disabled={processing}
                            />
                            <div className="space-y-2">
                                <Label htmlFor="athlete-status">Estado</Label>
                                <Select
                                    value={data.status}
                                    disabled={processing}
                                    onValueChange={(v) =>
                                        setData(
                                            'status',
                                            v as 'active' | 'inactive',
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="athlete-status"
                                        className="w-full"
                                        aria-invalid={Boolean(errors.status)}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">
                                            Activo
                                        </SelectItem>
                                        <SelectItem value="inactive">
                                            Inactivo
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.status} />
                            </div>
                        </RecordSection>
                    </aside>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" disabled={processing}>
                        {processing ? (
                            <LoaderCircle className="animate-spin" />
                        ) : (
                            <Save />
                        )}
                        {athlete ? 'Guardar cambios' : 'Crear atleta'}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href={federationRoutes.show.url(federationId)}>
                            Cancelar
                        </Link>
                    </Button>
                    {progress && (
                        <p
                            role="status"
                            className="text-muted-foreground text-sm"
                        >
                            Subiendo archivos: {progress.percentage}%
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
}
