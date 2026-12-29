import { useDateLimits } from '@/components/date-limits';
import CategorySelect, {
    categoryLabel,
    type SportsCategory,
} from '@/components/sports/category-select';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import {
    RecordField,
    RecordSection,
    UnknownBoolean,
} from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { groupByYear } from '@/lib/athlete-profile';
import { fieldLabel } from '@/lib/field-label';
import routes from '@/routes/federations/athletes/seasons';
import { useForm } from '@inertiajs/react';
import { useId, useState } from 'react';

export type AthleteSeason = {
    id: number;
    federation_id?: number;
    year: number;
    status: 'active' | 'inactive' | null;
    is_high_performance: boolean | null;
    category_id: number | null;
    category: SportsCategory | null;
};
export default function AthleteSeasons({
    seasons,
    categories,
    federationId,
    athleteId,
    readonly = false,
}: {
    seasons: AthleteSeason[];
    categories: SportsCategory[];
    federationId: number;
    athleteId: number;
    readonly?: boolean;
}) {
    const currentYear = Number(useDateLimits().maxDate.slice(0, 4));
    const formId = useId();
    const [open, setOpen] = useState(false);
    const form = useForm({
        year: '',
        status: '',
        is_high_performance: null as boolean | null,
        category_id: '',
    });
    const show = (season?: AthleteSeason) => {
        form.clearErrors();
        form.setData({
            year: season ? String(season.year) : '',
            status: season?.status ?? '',
            is_high_performance: season?.is_high_performance ?? null,
            category_id: String(season?.category_id ?? ''),
        });
        setOpen(true);
    };
    return (
        <RecordSection
            title="Estado por año"
            className="min-w-0"
            description="Federación, categoría, estado y alto rendimiento del período. Alimenta el informe anual sin depender del estado actual."
        >
            {!readonly && (
                <Button type="button" variant="outline" onClick={() => show()}>
                    Registrar estado anual
                </Button>
            )}
            {seasons.length ? (
                <ol
                    className="ml-2 border-l pl-5"
                    aria-label="Trayectoria deportiva por año"
                >
                    {groupByYear(seasons).map(([year, records]) => (
                        <li key={year} className="relative pb-6 last:pb-0">
                            <span
                                className="bg-primary ring-card absolute top-1.5 -left-[25px] size-2 rounded-full ring-4"
                                aria-hidden="true"
                            />
                            <h3 className="mb-3 font-semibold tabular-nums">
                                {year}
                            </h3>
                            <div className="space-y-3">
                                {records.map((season) => (
                                    <article
                                        key={season.id}
                                        className="min-w-0 space-y-3 rounded-lg border p-4"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <Badge
                                                variant={
                                                    season.status === 'active'
                                                        ? 'success'
                                                        : season.status ===
                                                            'inactive'
                                                          ? 'secondary'
                                                          : 'outline'
                                                }
                                            >
                                                {season.status === 'active'
                                                    ? 'Activo'
                                                    : season.status ===
                                                        'inactive'
                                                      ? 'Inactivo'
                                                      : 'Estado sin registrar'}
                                            </Badge>
                                            {!readonly &&
                                                (season.federation_id ===
                                                    undefined ||
                                                    season.federation_id ===
                                                        federationId) && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            show(season)
                                                        }
                                                    >
                                                        Editar estado{' '}
                                                        {season.year}
                                                    </Button>
                                                )}
                                        </div>
                                        {season.federation_id !== undefined &&
                                            season.federation_id !==
                                                federationId && (
                                                <Badge variant="secondary">
                                                    Estado de la federación
                                                    anterior
                                                </Badge>
                                            )}
                                        <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                            <div className="min-w-0">
                                                <dt className="text-muted-foreground">
                                                    Categoría
                                                </dt>
                                                <dd className="mt-1 break-words">
                                                    {season.category
                                                        ? categoryLabel(
                                                              season.category,
                                                          )
                                                        : 'Sin registrar'}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted-foreground">
                                                    Alto rendimiento
                                                </dt>
                                                <dd className="mt-1">
                                                    <Badge
                                                        variant={
                                                            season.is_high_performance ===
                                                            true
                                                                ? 'info'
                                                                : 'outline'
                                                        }
                                                    >
                                                        {season.is_high_performance ===
                                                        null
                                                            ? 'Sin registrar'
                                                            : season.is_high_performance
                                                              ? 'Sí'
                                                              : 'No'}
                                                    </Badge>
                                                </dd>
                                            </div>
                                        </dl>
                                    </article>
                                ))}
                            </div>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="text-muted-foreground text-sm">
                    Sin estados anuales registrados.
                </p>
            )}
            {open && (
                <Modal
                    title={'Estado deportivo anual'}
                    description="Guardar el año actual también actualiza el perfil. Los otros años conservan su estado histórico."
                    onClose={() => {
                        if (!form.processing) setOpen(false);
                    }}
                >
                    <form
                        id={formId}
                        noValidate
                        className="space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(
                                routes.store.url({
                                    federation: federationId,
                                    athlete: athleteId,
                                }),
                                {
                                    preserveScroll: true,
                                    onSuccess: () => setOpen(false),
                                },
                            );
                        }}
                    >
                        <RecordField
                            label="Año del estado"
                            type="year"
                            value={form.data.year}
                            onChange={(v) => form.setData('year', v)}
                            error={form.errors.year}
                            required
                            disabled={form.processing}
                        />
                        <Label htmlFor="season-status">
                            {fieldLabel(
                                'Estado del período',
                                Number(form.data.year) !== currentYear,
                            )}
                        </Label>
                        <Select
                            value={form.data.status || 'unknown'}
                            disabled={form.processing}
                            onValueChange={(v) =>
                                form.setData('status', v === 'unknown' ? '' : v)
                            }
                        >
                            <SelectTrigger id="season-status">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="unknown">
                                    Sin registrar
                                </SelectItem>
                                <SelectItem value="active">Activo</SelectItem>
                                <SelectItem value="inactive">
                                    Inactivo
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        {form.errors.status && (
                            <p className="text-destructive text-sm">
                                {form.errors.status}
                            </p>
                        )}
                        <CategorySelect
                            categories={categories}
                            value={form.data.category_id}
                            onChange={(v) => form.setData('category_id', v)}
                            federationId={federationId}
                            disabled={form.processing}
                            error={form.errors.category_id}
                            allowCreate={false}
                        />
                        <UnknownBoolean
                            optional
                            label="¿Atleta de alto rendimiento en ese año?"
                            value={form.data.is_high_performance}
                            onChange={(v) =>
                                form.setData('is_high_performance', v)
                            }
                            error={form.errors.is_high_performance}
                            disabled={form.processing}
                        />
                        <ModalActions>
                            <Button
                                form={formId}
                                type="submit"
                                disabled={form.processing}
                            >
                                {form.processing
                                    ? 'Guardando…'
                                    : 'Guardar estado anual'}
                            </Button>
                        </ModalActions>
                    </form>
                </Modal>
            )}
        </RecordSection>
    );
}
