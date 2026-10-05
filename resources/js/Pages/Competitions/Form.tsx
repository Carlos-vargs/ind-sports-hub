import InputError from '@/Components/InputError';
import DocumentUpload, {
    SavedDocument,
} from '@/components/sports/document-upload';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import routes from '@/routes/competitions';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { CompetitionRecord, FederationOption } from './types';

export default function Form({
    competition,
    federations,
    types,
    documentTypes,
    documents = [],
}: {
    competition?: CompetitionRecord;
    federations: FederationOption[];
    types: Record<string, string>;
    documentTypes: Record<string, string>;
    documents?: SavedDocument[];
}) {
    const form = useForm({
        _method: competition ? 'patch' : 'post',
        federation_id: competition ? String(competition.federation_id) : '',
        title: competition?.title ?? '',
        scheduled_on: competition?.scheduled_on ?? '',
        types: competition?.types ?? ([] as string[]),
        planning_notes: competition?.planning_notes ?? '',
        change_reason: competition?.change_reason ?? '',
        results: competition?.results ?? '',
        attendance:
            competition?.attendance == null
                ? ''
                : String(competition.attendance),
        executed_amount: competition?.executed_amount ?? '',
        referee_payment: competition?.referee_payment ?? '',
        documents: Object.fromEntries(
            Object.keys(documentTypes).map((key) => [key, null]),
        ) as Record<string, File | null>,
    });
    const title = competition ? 'Editar competencia' : 'Nueva competencia';
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(
            competition
                ? routes.update.url(competition.id)
                : routes.store.url(),
            { forceFormData: true },
        );
    };
    const textFields = {
        results: 'Resultados informados',
        executed_amount: 'Monto ejecutado informado',
        referee_payment: 'Pago de árbitros informado',
    } as const;
    return (
        <AppLayout title={title}>
            <Head title={title} />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Button variant="ghost" asChild>
                    <Link href={routes.index.url()}>
                        Calendario y competencias
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-semibold">{title}</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Registra solamente la información conocida de la
                        planificación y ejecución.
                    </p>
                </div>
                <form
                    noValidate
                    onSubmit={submit}
                    className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                    <div className="space-y-6 lg:col-span-8">
                        <RecordSection title="Planificación">
                            <RecordField
                                label="Nombre de la competencia"
                                value={form.data.title}
                                onChange={(v) => form.setData('title', v)}
                                error={form.errors.title}
                                disabled={form.processing}
                                required
                            />
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="competition-federation">
                                        Federación
                                    </Label>
                                    <Select
                                        value={form.data.federation_id}
                                        onValueChange={(value) =>
                                            form.setData('federation_id', value)
                                        }
                                        disabled={form.processing}
                                        required
                                    >
                                        <SelectTrigger
                                            id="competition-federation"
                                            className="w-full"
                                            aria-invalid={
                                                !!form.errors.federation_id
                                            }
                                        >
                                            <SelectValue placeholder="Selecciona una federación" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {federations.map((f) => (
                                                <SelectItem
                                                    key={f.id}
                                                    value={String(f.id)}
                                                >
                                                    {f.acronym} · {f.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.federation_id}
                                    />
                                </div>
                                <RecordField
                                    label="Fecha programada"
                                    type="date"
                                    value={form.data.scheduled_on}
                                    onChange={(v) =>
                                        form.setData('scheduled_on', v)
                                    }
                                    error={form.errors.scheduled_on}
                                    disabled={form.processing}
                                    required
                                />
                            </div>
                            <RecordField
                                label="Notas de planificación"
                                type="textarea"
                                maxLength={5000}
                                value={form.data.planning_notes}
                                onChange={(v) =>
                                    form.setData('planning_notes', v)
                                }
                                error={form.errors.planning_notes}
                                disabled={form.processing}
                            />
                            <RecordField
                                label="Motivo del cambio o mandato federativo"
                                type="textarea"
                                maxLength={5000}
                                value={form.data.change_reason}
                                onChange={(v) =>
                                    form.setData('change_reason', v)
                                }
                                error={form.errors.change_reason}
                                disabled={form.processing}
                            />
                        </RecordSection>
                        <RecordSection
                            title="Seguimiento de ejecución"
                            description="Un campo vacío significa que no hay información registrada."
                        >
                            <RecordField
                                label="Público asistente"
                                type="number"
                                value={form.data.attendance}
                                onChange={(v) => form.setData('attendance', v)}
                                error={form.errors.attendance}
                                disabled={form.processing}
                            />
                            {Object.entries(textFields).map(([key, label]) => {
                                const field = key as keyof typeof textFields;
                                return (
                                    <RecordField
                                        key={key}
                                        label={label}
                                        type={
                                            key === 'results'
                                                ? 'textarea'
                                                : 'money'
                                        }
                                        maxLength={5000}
                                        value={form.data[field]}
                                        onChange={(v) => form.setData(field, v)}
                                        error={form.errors[field]}
                                        disabled={form.processing}
                                    />
                                );
                            })}
                        </RecordSection>
                        {Object.entries(documentTypes).map(([type, label]) => (
                            <DocumentUpload
                                key={type}
                                title={label}
                                file={form.data.documents[type]}
                                saved={documents.find((d) => d.type === type)}
                                error={
                                    (form.errors as Record<string, string>)[
                                        `documents.${type}`
                                    ]
                                }
                                disabled={form.processing}
                                onChange={(file) =>
                                    form.setData('documents', {
                                        ...form.data.documents,
                                        [type]: file,
                                    })
                                }
                                imagesOnly={type === 'photograph'}
                            />
                        ))}
                        <InputError message={form.errors.documents} />
                    </div>
                    <div className="space-y-6 lg:col-span-4">
                        <RecordSection
                            title="Tipo de competencia"
                            description="Selecciona los tipos que correspondan; pueden coincidir."
                        >
                            <fieldset
                                className="space-y-3"
                                disabled={form.processing}
                            >
                                <legend className="sr-only">
                                    Tipos de competencia
                                </legend>
                                {Object.entries(types).map(([key, label]) => (
                                    <label
                                        key={key}
                                        className="flex items-center gap-3 text-sm"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.data.types.includes(
                                                key,
                                            )}
                                            onChange={(e) =>
                                                form.setData(
                                                    'types',
                                                    e.target.checked
                                                        ? [
                                                              ...form.data
                                                                  .types,
                                                              key,
                                                          ]
                                                        : form.data.types.filter(
                                                              (t) => t !== key,
                                                          ),
                                                )
                                            }
                                            className="accent-primary size-4"
                                        />
                                        {label}
                                    </label>
                                ))}
                            </fieldset>
                            <InputError
                                message={
                                    form.errors.types ||
                                    (form.errors as Record<string, string>)[
                                        'types.0'
                                    ]
                                }
                            />
                        </RecordSection>
                        <RecordSection title="Guardar registro">
                            {form.progress && (
                                <p role="status" className="text-sm">
                                    Subiendo archivos:{' '}
                                    {form.progress.percentage}%
                                </p>
                            )}
                            <Button
                                className="w-full"
                                disabled={
                                    form.processing || !federations.length
                                }
                            >
                                {form.processing
                                    ? 'Guardando…'
                                    : competition
                                      ? 'Guardar cambios'
                                      : 'Crear competencia'}
                            </Button>
                            {!federations.length && (
                                <p className="text-sm">
                                    Registra una federación antes de crear una
                                    competencia.
                                </p>
                            )}
                            <Button
                                variant="outline"
                                className="w-full"
                                asChild
                            >
                                <Link
                                    href={
                                        competition
                                            ? routes.show.url(competition.id)
                                            : routes.index.url()
                                    }
                                >
                                    Cancelar
                                </Link>
                            </Button>
                            {form.recentlySuccessful && (
                                <p role="status">Registro guardado.</p>
                            )}
                        </RecordSection>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
