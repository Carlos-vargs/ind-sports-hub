import CategorySelect, {
    categoryLabel,
    type SportsCategory,
} from '@/components/sports/category-select';
import {
    RecordField,
    RecordSection,
    UnknownBoolean,
} from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import routes from '@/routes/federations/athletes/seasons';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';

export type AthleteSeason = {
    id: number;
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
            description="Federación, categoría, estado y alto rendimiento del período. Alimenta el informe anual sin depender del estado actual."
        >
            {!readonly && (
                <Button type="button" variant="outline" onClick={() => show()}>
                    Registrar estado anual
                </Button>
            )}
            {seasons.length ? (
                <ul className="space-y-3">
                    {seasons.map((season) => (
                        <li key={season.id} className="rounded-md border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <strong>{season.year}</strong>
                                {!readonly && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => show(season)}
                                    >
                                        Editar estado {season.year}
                                    </Button>
                                )}
                            </div>
                            <p className="text-muted-foreground mt-2 text-sm">
                                {season.status === 'active'
                                    ? 'Activo'
                                    : season.status === 'inactive'
                                      ? 'Inactivo'
                                      : 'Estado desconocido'}{' '}
                                · Alto rendimiento:{' '}
                                {season.is_high_performance === null
                                    ? 'Sin registrar'
                                    : season.is_high_performance
                                      ? 'Sí'
                                      : 'No'}
                            </p>
                            <p className="mt-2 text-sm">
                                {season.category
                                    ? categoryLabel(season.category)
                                    : 'Categoría sin registrar'}
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-muted-foreground text-sm">
                    Sin estados anuales registrados.
                </p>
            )}
            <Dialog
                open={open}
                onOpenChange={(v) => {
                    if (!form.processing) setOpen(v);
                }}
            >
                <DialogContent className="max-h-[90dvh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Estado deportivo anual</DialogTitle>
                        <DialogDescription>
                            Guardar el año actual también actualiza el perfil.
                            Los otros años conservan su estado histórico.
                        </DialogDescription>
                    </DialogHeader>
                    <form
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
                            type="number"
                            value={form.data.year}
                            onChange={(v) => form.setData('year', v)}
                            error={form.errors.year}
                            required
                            disabled={form.processing}
                        />
                        <Label htmlFor="season-status">
                            Estado del período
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
                            label="¿Atleta de alto rendimiento en ese año?"
                            value={form.data.is_high_performance}
                            onChange={(v) =>
                                form.setData('is_high_performance', v)
                            }
                            error={form.errors.is_high_performance}
                            disabled={form.processing}
                        />
                        <Button type="submit" disabled={form.processing}>
                            {form.processing
                                ? 'Guardando…'
                                : 'Guardar estado anual'}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </RecordSection>
    );
}
