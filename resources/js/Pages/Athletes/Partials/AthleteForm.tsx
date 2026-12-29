import { useDateLimits } from '@/components/date-limits';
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
import { Input } from '@/components/ui/input';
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
import { differenceInYears, isValid, parseISO } from 'date-fns';
import { LoaderCircle, Save } from 'lucide-react';
import { useId, useRef, useState, type FormEventHandler } from 'react';
import AthleteAchievements, {
    type AthleteAchievement,
} from './AthleteAchievements';
import AthleteSeasons, { type AthleteSeason } from './AthleteSeasons';
import AthleteTransferDialog, {
    type TransferFederation,
} from './AthleteTransferDialog';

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
    registered_age: number | null;
    identification_type: string | null;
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
    federation,
    transferFederations = [],
    identificationTypes,
    athlete,
    departments,
    categories,
    documentTypes,
}: {
    federation: TransferFederation;
    transferFederations?: TransferFederation[];
    identificationTypes: Record<string, string>;
    athlete?: EditableAthlete;
    departments: DepartmentOption[];
    categories: SportsCategory[];
    documentTypes: Record<string, string>;
}) {
    const federationId = federation.id;
    const federationInputId = useId();
    const today = useDateLimits('birth').maxDate;
    const [transferring, setTransferring] = useState(false);
    const transferTrigger = useRef<HTMLButtonElement>(null);
    const form = useForm({
        first_name: athlete?.first_name ?? '',
        last_name: athlete?.last_name ?? '',
        category_id: String(athlete?.category_id ?? ''),
        is_high_performance:
            athlete?.is_high_performance ?? (null as boolean | null),
        status: athlete?.status ?? ('active' as 'active' | 'inactive'),
        age: String(athlete?.registered_age ?? ''),
        identification_type: athlete?.identification_type ?? '',
        birth_date: athlete?.birth_date ?? '',
        sex: athlete?.sex ?? '',
        department: athlete?.department ?? '',
        identity_number: athlete?.identity_number ?? '',
        academy: athlete?.academy ?? '',
        from_school_sport:
            athlete?.from_school_sport ?? (null as boolean | null),
        documents: Object.fromEntries(
            Object.keys(documentTypes).map((key) => [key, null]),
        ) as Record<string, File | null>,
    });
    const { data, setData, errors, processing, progress } = form;
    const birth = data.birth_date ? parseISO(data.birth_date) : undefined;
    const calculatedAge =
        birth && isValid(birth)
            ? String(differenceInYears(parseISO(today), birth))
            : '';
    const fieldError = (key: string) => (errors as Record<string, string>)[key];
    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        form.transform((values) => ({
            ...values,
            identity_number:
                values.identification_type === 'identity'
                    ? values.identity_number
                    : undefined,
            age: values.birth_date ? undefined : values.age,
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
            {athlete && transferFederations.length > 0 && (
                <div className="flex flex-wrap items-center justify-end gap-3">
                    {form.isDirty && (
                        <p className="text-muted-foreground text-sm">
                            Guarda o descarta los cambios antes de transferir.
                        </p>
                    )}
                    {form.isDirty && (
                        <Button
                            type="button"
                            variant="ghost"
                            disabled={processing}
                            onClick={() => {
                                form.reset();
                                form.clearErrors();
                            }}
                        >
                            Descartar cambios
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        ref={transferTrigger}
                        disabled={processing || form.isDirty}
                        onClick={() => setTransferring(true)}
                    >
                        Transferir de federación
                    </Button>
                </div>
            )}
            {athlete && transferring && (
                <AthleteTransferDialog
                    athleteId={athlete.id}
                    federationId={federationId}
                    federations={transferFederations}
                    onClose={() => setTransferring(false)}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        transferTrigger.current?.focus();
                    }}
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
                                    value={
                                        data.birth_date
                                            ? calculatedAge
                                            : data.age
                                    }
                                    type="number"
                                    onChange={(v) => setData('age', v)}
                                    error={errors.age}
                                    readOnly={!!data.birth_date}
                                    disabled={processing}
                                />
                                <ChoiceField
                                    label="Tipo de identificación"
                                    labelOptional
                                    optional
                                    value={data.identification_type}
                                    options={dictionaryOptions(
                                        identificationTypes,
                                    )}
                                    onChange={(value) =>
                                        setData((current) => ({
                                            ...current,
                                            identification_type: value,
                                            documents: Object.fromEntries(
                                                Object.entries(
                                                    current.documents,
                                                ).map(([key, file]) => [
                                                    key,
                                                    key in identificationTypes
                                                        ? null
                                                        : file,
                                                ]),
                                            ),
                                        }))
                                    }
                                    error={errors.identification_type}
                                    disabled={processing}
                                />
                                {data.identification_type === 'identity' && (
                                    <RecordField
                                        label="Número de cédula"
                                        required
                                        value={data.identity_number}
                                        onChange={(v) =>
                                            setData('identity_number', v)
                                        }
                                        error={errors.identity_number}
                                        maxLength={100}
                                        disabled={processing}
                                    />
                                )}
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
                            </div>
                        </RecordSection>
                        <RecordSection title="Información deportiva">
                            <div className="grid grid-cols-1 gap-5">
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor={federationInputId}>
                                        Federación
                                    </Label>
                                    <Input
                                        id={federationInputId}
                                        value={`${federation.name} · ${federation.acronym}`}
                                        disabled
                                    />
                                </div>
                                <CategorySelect
                                    categories={categories}
                                    federationId={federationId}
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
                        {Object.entries(documentTypes)
                            .filter(
                                ([type]) =>
                                    type === 'federation_endorsement' ||
                                    type === data.identification_type,
                            )
                            .map(([type, title]) => (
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
                <div className="flex flex-wrap items-center justify-end gap-3">
                    <Button variant="outline" asChild>
                        <Link href={federationRoutes.show.url(federationId)}>
                            Cancelar
                        </Link>
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? (
                            <LoaderCircle className="animate-spin" />
                        ) : (
                            <Save />
                        )}
                        {athlete ? 'Guardar cambios' : 'Crear atleta'}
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
