import InputError from '@/Components/InputError';
import {
    typeLabel,
    type SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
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
    statuses,
    kinds,
    categoryOptions,
}: {
    competition?: CompetitionRecord;
    federations: FederationOption[];
    types: Record<string, string>;
    statuses: Record<string, string>;
    kinds: Record<string, string>;
    categoryOptions: (SportsCategory & { federation_id: number })[];
}) {
    const form = useForm({
        _method: competition ? 'patch' : 'post',
        federation_id: competition
            ? String(competition.federation_id)
            : federations.length === 1
              ? String(federations[0].id)
              : '',
        title: competition?.title ?? '',
        activity_kind: competition?.activity_kind ?? 'competition',
        status: competition?.status ?? 'planned',
        venue: competition?.venue ?? '',
        location: competition?.location ?? '',
        category_ids:
            competition?.categories.map((category) => String(category.id)) ??
            ([] as string[]),
        sync_categories: true,
        scheduled_on: competition?.scheduled_on ?? '',
        types: competition?.types ?? ([] as string[]),
        planning_notes: competition?.planning_notes ?? '',
        change_reason:
            competition?.status === 'cancelled'
                ? (competition.change_reason ?? '')
                : '',
    });
    const [categoryBases, setCategoryBases] = useState<string[]>(() =>
        Array.from(
            new Set(
                categoryOptions
                    .filter((category) =>
                        competition?.categories.some(
                            (selected) => selected.id === category.id,
                        ),
                    )
                    .map((category) => String(category.base_id ?? category.id)),
            ),
        ),
    );
    const availableCategories = categoryOptions.filter(
        (category) =>
            String(category.federation_id) === form.data.federation_id &&
            (form.data.category_ids.includes(String(category.id)) ||
                (category.is_active !== false &&
                    category.base?.is_active !== false)),
    );
    const bases = Array.from(
        new Map(
            availableCategories.map((category) => [
                String(category.base_id ?? category.id),
                {
                    id: String(category.base_id ?? category.id),
                    name: category.base?.name ?? category.name,
                    discipline:
                        category.base?.discipline ?? category.discipline,
                },
            ]),
        ).values(),
    );
    const baseLabels = Object.fromEntries(
        bases.map((base) => [
            base.id,
            bases.some(
                (other) => other.id !== base.id && other.name === base.name,
            )
                ? `${base.name} · ${base.discipline}`
                : base.name,
        ]),
    );
    const title = competition ? 'Editar actividad' : 'Nueva actividad';
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(
            competition
                ? routes.update.url(competition.id)
                : routes.store.url(),
        );
    };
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
                        Registra la información de planificación de la
                        actividad.
                    </p>
                    <p className="text-muted-foreground mt-2 text-sm break-words">
                        <span className="font-medium">Organizador:</span>{' '}
                        {federations.find(
                            (f) => String(f.id) === form.data.federation_id,
                        )?.acronym || 'Selecciona una federación'}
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
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="competition-federation">
                                        Federación
                                    </Label>
                                    <Select
                                        value={form.data.federation_id}
                                        onValueChange={(value) => {
                                            form.setData({
                                                ...form.data,
                                                federation_id: value,
                                                category_ids: [],
                                            });
                                            setCategoryBases([]);
                                        }}
                                        disabled={
                                            form.processing || !!competition
                                        }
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
                                    label="Fecha"
                                    type="date"
                                    dateProfile="planning"
                                    value={form.data.scheduled_on}
                                    onChange={(v) =>
                                        form.setData('scheduled_on', v)
                                    }
                                    error={form.errors.scheduled_on}
                                    disabled={form.processing}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <ChoiceField
                                    label="Estado de la actividad"
                                    value={form.data.status}
                                    options={dictionaryOptions(statuses)}
                                    onChange={(v) =>
                                        form.setData({
                                            ...form.data,
                                            status: v,
                                            change_reason:
                                                v === 'cancelled'
                                                    ? form.data.change_reason
                                                    : '',
                                        })
                                    }
                                    disabled={form.processing}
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
                                <div className="min-w-0 space-y-2 break-words sm:col-span-2">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="min-w-0 space-y-2">
                                            <Label htmlFor="competition-category-filter">
                                                Categorías
                                            </Label>
                                            <MultiSelect
                                                id="competition-category-filter"
                                                label="Categorías"
                                                placeholder="Todas las categorías"
                                                searchLabel="Buscar categoría"
                                                emptyMessage="No hay categorías."
                                                options={baseLabels}
                                                value={categoryBases}
                                                onChange={setCategoryBases}
                                                disabled={
                                                    form.processing ||
                                                    !form.data.federation_id
                                                }
                                            />
                                        </div>
                                        <div className="min-w-0 space-y-2">
                                            <Label htmlFor="competition-categories">
                                                {fieldLabel('Tipos', true)}
                                            </Label>
                                            <MultiSelect
                                                id="competition-categories"
                                                placeholder="Seleccionar tipos"
                                                searchLabel="Buscar tipo"
                                                emptyMessage="No se encontraron tipos."
                                                label={fieldLabel(
                                                    'Tipos',
                                                    true,
                                                )}
                                                options={Object.fromEntries(
                                                    availableCategories
                                                        .filter(
                                                            (category) =>
                                                                !categoryBases.length ||
                                                                categoryBases.includes(
                                                                    String(
                                                                        category.base_id ??
                                                                            category.id,
                                                                    ),
                                                                ) ||
                                                                form.data.category_ids.includes(
                                                                    String(
                                                                        category.id,
                                                                    ),
                                                                ),
                                                        )
                                                        .map((category) => [
                                                            String(category.id),
                                                            `${baseLabels[String(category.base_id ?? category.id)]} · ${typeLabel(category)}`,
                                                        ]),
                                                )}
                                                value={form.data.category_ids}
                                                onChange={(value) =>
                                                    form.setData(
                                                        'category_ids',
                                                        value,
                                                    )
                                                }
                                                disabled={
                                                    form.processing ||
                                                    !form.data.federation_id
                                                }
                                            />
                                        </div>
                                    </div>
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
                                            Fuente: {competition.category_notes}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <RecordField
                                optional
                                label="Notas"
                                type="textarea"
                                maxLength={5000}
                                value={form.data.planning_notes}
                                onChange={(v) =>
                                    form.setData('planning_notes', v)
                                }
                                error={form.errors.planning_notes}
                                disabled={form.processing}
                            />
                            {form.data.status === 'cancelled' && (
                                <RecordField
                                    required
                                    label="Motivo del cambio"
                                    type="textarea"
                                    maxLength={5000}
                                    value={form.data.change_reason}
                                    onChange={(v) =>
                                        form.setData('change_reason', v)
                                    }
                                    error={form.errors.change_reason}
                                    disabled={form.processing}
                                />
                            )}
                        </RecordSection>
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
                                            onCheckedChange={(checked) => {
                                                const nextTypes =
                                                    checked === true
                                                        ? [
                                                              ...form.data
                                                                  .types,
                                                              key,
                                                          ]
                                                        : form.data.types.filter(
                                                              (t) => t !== key,
                                                          );
                                                form.setData(
                                                    'types',
                                                    nextTypes,
                                                );
                                            }}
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
                                      : 'Crear actividad'}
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
