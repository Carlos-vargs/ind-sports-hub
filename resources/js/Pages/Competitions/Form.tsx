import InputError from '@/Components/InputError';
import {
    categoryLabel,
    type SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
import DocumentUpload, {
    SavedDocument,
} from '@/components/sports/document-upload';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { MultiSelect } from '@/components/ui/multi-select';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { fieldLabel } from '@/lib/field-label';
import routes from '@/routes/competitions';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { CompetitionRecord, FederationOption } from './types';

export default function Form({
    competition,
    federations,
    types,
    documentTypes,
    documents = [],
    statuses,
    kinds,
    canManageExpenses,
    categoryOptions,
}: {
    competition?: CompetitionRecord;
    federations: FederationOption[];
    types: Record<string, string>;
    documentTypes: Record<string, string>;
    documents?: SavedDocument[];
    statuses: Record<string, string>;
    kinds: Record<string, string>;
    canManageExpenses: boolean;
    categoryOptions: (SportsCategory & { federation_id: number })[];
}) {
    const form = useForm({
        _method: competition ? 'patch' : 'post',
        federation_id: competition ? String(competition.federation_id) : '',
        title: competition?.title ?? '',
        calendar_year: String(
            competition?.calendar_year ?? new Date().getFullYear(),
        ),
        ends_on: competition?.ends_on ?? '',
        date_precision: competition?.date_precision ?? 'exact',
        activity_kind: competition?.activity_kind ?? 'competition',
        status: competition?.status ?? 'planned',
        scope: competition?.scope ?? '',
        venue: competition?.venue ?? '',
        location: competition?.location ?? '',
        organizer:
            competition?.organizer ||
            federations.find((f) => f.id === competition?.federation_id)
                ?.acronym ||
            '',
        category_ids:
            competition?.categories.map((category) => String(category.id)) ??
            ([] as string[]),
        sync_categories: true,
        expected_athletes: String(competition?.expected_athletes ?? ''),
        expected_staff: String(competition?.expected_staff ?? ''),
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
    const [categoryBase, setCategoryBase] = useState('');
    const availableCategories = categoryOptions.filter(
        (category) =>
            String(category.federation_id) === form.data.federation_id &&
            (form.data.category_ids.includes(String(category.id)) ||
                (category.is_active !== false &&
                    category.base?.is_active !== false)),
    );
    const title = competition ? 'Editar actividad' : 'Nueva actividad';
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) =>
            canManageExpenses
                ? data
                : (Object.fromEntries(
                      Object.entries(data).filter(
                          ([key]) =>
                              !['executed_amount', 'referee_payment'].includes(
                                  key,
                              ),
                      ),
                  ) as typeof data),
        );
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
                        <RecordSection
                            className="dark:bg-card bg-white"
                            title="Planificación"
                        >
                            <RecordField
                                label="Nombre de la actividad"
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
                                        onValueChange={(value) => {
                                            const previous = federations.find(
                                                (f) =>
                                                    String(f.id) ===
                                                    form.data.federation_id,
                                            )?.acronym;
                                            const next =
                                                federations.find(
                                                    (f) =>
                                                        String(f.id) === value,
                                                )?.acronym ?? '';
                                            form.setData({
                                                ...form.data,
                                                federation_id: value,
                                                category_ids: [],
                                                organizer:
                                                    !form.data.organizer.trim() ||
                                                    form.data.organizer ===
                                                        previous
                                                        ? next
                                                        : form.data.organizer,
                                            });
                                        }}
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
                                    optional={
                                        form.data.date_precision === 'unknown'
                                    }
                                    label="Fecha programada"
                                    type="date"
                                    value={form.data.scheduled_on}
                                    onChange={(v) =>
                                        form.setData({
                                            ...form.data,
                                            scheduled_on: v,
                                            calendar_year:
                                                v.slice(0, 4) ||
                                                form.data.calendar_year,
                                            ends_on: form.data.ends_on || v,
                                        })
                                    }
                                    error={form.errors.scheduled_on}
                                    disabled={form.processing}
                                    required={
                                        form.data.date_precision !== 'unknown'
                                    }
                                />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <RecordField
                                    label="Año del calendario"
                                    type="number"
                                    value={form.data.calendar_year}
                                    onChange={(v) =>
                                        form.setData('calendar_year', v)
                                    }
                                    error={form.errors.calendar_year}
                                    required
                                />
                                <RecordField
                                    optional={!form.data.scheduled_on}
                                    required={!!form.data.scheduled_on}
                                    label="Fecha final"
                                    type="date"
                                    value={form.data.ends_on}
                                    onChange={(v) => form.setData('ends_on', v)}
                                    error={form.errors.ends_on}
                                />
                                <ChoiceField
                                    label="Precisión de fecha"
                                    value={form.data.date_precision}
                                    options={dictionaryOptions({
                                        exact: 'Exacta',
                                        tentative: 'Tentativa',
                                        unknown: 'Por confirmar',
                                    })}
                                    onChange={(v) =>
                                        form.setData({
                                            ...form.data,
                                            date_precision: v as
                                                | 'exact'
                                                | 'tentative'
                                                | 'unknown',
                                            scheduled_on:
                                                v === 'unknown'
                                                    ? ''
                                                    : form.data.scheduled_on,
                                            ends_on:
                                                v === 'unknown'
                                                    ? ''
                                                    : form.data.ends_on,
                                        })
                                    }
                                    error={form.errors.date_precision}
                                />
                                <ChoiceField
                                    label="Estado de la actividad"
                                    value={form.data.status}
                                    options={dictionaryOptions(statuses)}
                                    onChange={(v) => form.setData('status', v)}
                                    error={form.errors.status}
                                />
                                <ChoiceField
                                    label="Tipo de actividad"
                                    value={form.data.activity_kind}
                                    options={dictionaryOptions(kinds)}
                                    onChange={(v) =>
                                        form.setData('activity_kind', v)
                                    }
                                    error={form.errors.activity_kind}
                                />
                                <ChoiceField
                                    labelOptional
                                    label="Alcance territorial"
                                    value={form.data.scope}
                                    options={dictionaryOptions({
                                        municipal: 'Municipal',
                                        departmental: 'Departamental',
                                        regional: 'Regional',
                                        national: 'Nacional',
                                        international: 'Internacional',
                                    })}
                                    onChange={(v) => form.setData('scope', v)}
                                    error={form.errors.scope}
                                    optional
                                />
                                <RecordField
                                    optional
                                    label="Sede"
                                    value={form.data.venue}
                                    onChange={(v) => form.setData('venue', v)}
                                    error={form.errors.venue}
                                />
                                <RecordField
                                    optional
                                    label="Lugar"
                                    value={form.data.location}
                                    onChange={(v) =>
                                        form.setData('location', v)
                                    }
                                    error={form.errors.location}
                                />
                                <RecordField
                                    optional
                                    label="Organizador"
                                    value={form.data.organizer}
                                    onChange={(v) =>
                                        form.setData('organizer', v)
                                    }
                                    error={form.errors.organizer}
                                />
                                <div className="space-y-2">
                                    <Label htmlFor="competition-categories">
                                        Categorías
                                    </Label>
                                    <ChoiceField
                                        label="Categoría base"
                                        value={categoryBase}
                                        optional
                                        options={Array.from(
                                            new Map(
                                                availableCategories.map(
                                                    (category) => [
                                                        String(
                                                            category.base_id ??
                                                                category.id,
                                                        ),
                                                        {
                                                            value: String(
                                                                category.base_id ??
                                                                    category.id,
                                                            ),
                                                            label: `${category.base?.name ?? category.name} · ${category.base?.discipline ?? category.discipline}`,
                                                        },
                                                    ],
                                                ),
                                            ).values(),
                                        )}
                                        onChange={setCategoryBase}
                                        disabled={form.processing}
                                    />
                                    <MultiSelect
                                        id="competition-categories"
                                        placeholder="Seleccionar tipos de categoría"
                                        searchLabel="Buscar categoría"
                                        emptyMessage="No se encontraron categorías."
                                        label={fieldLabel(
                                            'Selecciona las categorías de la actividad',
                                            true,
                                        )}
                                        options={Object.fromEntries(
                                            availableCategories
                                                .filter(
                                                    (category) =>
                                                        !categoryBase ||
                                                        String(
                                                            category.base_id ??
                                                                category.id,
                                                        ) === categoryBase ||
                                                        form.data.category_ids.includes(
                                                            String(category.id),
                                                        ),
                                                )
                                                .map((category) => [
                                                    String(category.id),
                                                    categoryLabel(category),
                                                ]),
                                        )}
                                        value={form.data.category_ids}
                                        onChange={(value) =>
                                            form.setData('category_ids', value)
                                        }
                                        disabled={
                                            form.processing ||
                                            !form.data.federation_id
                                        }
                                    />
                                    <InputError
                                        message={
                                            form.errors.category_ids ||
                                            Object.entries(form.errors).find(
                                                ([key]) =>
                                                    key.startsWith(
                                                        'category_ids.',
                                                    ),
                                            )?.[1]
                                        }
                                    />
                                    {!availableCategories.length && (
                                        <p className="text-muted-foreground text-sm">
                                            Registra las categorías en el
                                            catálogo de la federación para
                                            seleccionarlas aquí.
                                        </p>
                                    )}
                                    {competition?.category_notes && (
                                        <p className="text-muted-foreground text-sm">
                                            Categorías informadas en la fuente:{' '}
                                            {competition.category_notes}
                                        </p>
                                    )}
                                </div>
                                <RecordField
                                    optional
                                    label="Atletas previstos"
                                    type="number"
                                    value={form.data.expected_athletes}
                                    onChange={(v) =>
                                        form.setData('expected_athletes', v)
                                    }
                                    error={form.errors.expected_athletes}
                                />
                                <RecordField
                                    optional
                                    label="Personal previsto"
                                    type="number"
                                    value={form.data.expected_staff}
                                    onChange={(v) =>
                                        form.setData('expected_staff', v)
                                    }
                                    error={form.errors.expected_staff}
                                />
                            </div>
                            <RecordField
                                optional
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
                                optional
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
                            className="dark:bg-card bg-white"
                            title="Seguimiento de ejecución"
                            description="Un campo vacío significa que no hay información registrada."
                        >
                            <RecordField
                                optional
                                label="Público asistente"
                                type="number"
                                value={form.data.attendance}
                                onChange={(v) => form.setData('attendance', v)}
                                error={form.errors.attendance}
                                disabled={form.processing}
                            />
                            {Object.entries(textFields)
                                .filter(
                                    ([key]) =>
                                        key === 'results' || canManageExpenses,
                                )
                                .map(([key, label]) => {
                                    const field =
                                        key as keyof typeof textFields;
                                    return (
                                        <RecordField
                                            optional
                                            key={key}
                                            label={label}
                                            type={
                                                key === 'results'
                                                    ? 'textarea'
                                                    : 'money'
                                            }
                                            maxLength={5000}
                                            value={form.data[field]}
                                            onChange={(v) =>
                                                form.setData(field, v)
                                            }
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
                            className="dark:bg-card bg-white"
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
                                        <Checkbox
                                            checked={form.data.types.includes(
                                                key,
                                            )}
                                            onCheckedChange={(checked) =>
                                                form.setData(
                                                    'types',
                                                    checked === true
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
                        <RecordSection
                            className="dark:bg-card bg-white"
                            title="Guardar registro"
                        >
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
