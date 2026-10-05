import InputError from '@/Components/InputError';
import { RecordField } from '@/components/sports/record-fields';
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
import routes from '@/routes/federations/categories';
import { useForm } from '@inertiajs/react';
import { useId, useState } from 'react';

export type SportsCategory = {
    id: number;
    name: string;
    discipline: string;
    branch: string | null;
    sex: string | null;
    min_age: number | null;
    max_age: number | null;
};
export function categoryLabel(category: SportsCategory) {
    return [
        category.name,
        category.discipline,
        category.branch,
        category.sex === 'female'
            ? 'Femenino'
            : category.sex === 'male'
              ? 'Masculino'
              : category.sex === 'mixed'
                ? 'Mixto'
                : null,
        category.min_age != null || category.max_age != null
            ? `${category.min_age ?? '—'}–${category.max_age ?? '—'} años`
            : null,
    ]
        .filter(Boolean)
        .join(' · ');
}

export default function CategorySelect({
    categories,
    value,
    onChange,
    federationId,
    discipline,
    disabled,
    error,
    allowCreate = true,
}: {
    categories: SportsCategory[];
    value: string;
    onChange: (value: string) => void;
    federationId: number;
    discipline?: string;
    disabled: boolean;
    error?: string;
    allowCreate?: boolean;
}) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const form = useForm({
        name: '',
        discipline: discipline ?? '',
        branch: '',
        sex: '',
        min_age: '',
        max_age: '',
    });
    const choices =
        discipline === undefined
            ? categories
            : categories.filter(
                  (c) =>
                      c.discipline.toLowerCase() ===
                      discipline.trim().toLowerCase(),
              );
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>Categoría deportiva</Label>
            <Select
                value={value || 'unknown'}
                disabled={disabled}
                onValueChange={(v) => onChange(v === 'unknown' ? '' : v)}
            >
                <SelectTrigger
                    id={id}
                    className="w-full"
                    aria-invalid={Boolean(error)}
                >
                    <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="unknown">Sin registrar</SelectItem>
                    {choices.map((c) => (
                        <SelectItem value={String(c.id)} key={c.id}>
                            {categoryLabel(c)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <InputError message={error} />
            {allowCreate && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => {
                        form.setData('discipline', discipline ?? '');
                        form.clearErrors();
                        setOpen(true);
                    }}
                >
                    Crear categoría
                </Button>
            )}
            <Dialog
                open={open}
                onOpenChange={(v) => {
                    if (!form.processing) setOpen(v);
                }}
            >
                <DialogContent className="max-h-[90dvh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Nueva categoría</DialogTitle>
                        <DialogDescription>
                            Define una categoría reutilizable para los atletas
                            de esta federación.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        noValidate
                        className="space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            form.post(routes.store.url(federationId), {
                                preserveScroll: true,
                                onSuccess: (page) => {
                                    const list = page.props.categories as
                                        SportsCategory[] | undefined;
                                    const created = list?.find(
                                        (c) =>
                                            c.name === form.data.name.trim() &&
                                            c.discipline ===
                                                form.data.discipline.trim() &&
                                            (c.branch ?? '') ===
                                                form.data.branch.trim() &&
                                            (c.sex ?? '') === form.data.sex &&
                                            String(c.min_age ?? '') ===
                                                form.data.min_age &&
                                            String(c.max_age ?? '') ===
                                                form.data.max_age,
                                    );
                                    if (created) onChange(String(created.id));
                                    setOpen(false);
                                    form.reset();
                                },
                            });
                        }}
                    >
                        <RecordField
                            label="Nombre de la categoría"
                            value={form.data.name}
                            onChange={(v) => form.setData('name', v)}
                            error={form.errors.name}
                            required
                            disabled={form.processing}
                            maxLength={100}
                        />
                        <RecordField
                            label="Disciplina de la categoría"
                            value={form.data.discipline}
                            onChange={(v) => form.setData('discipline', v)}
                            error={form.errors.discipline}
                            required
                            disabled={form.processing}
                            maxLength={100}
                        />
                        <RecordField
                            label="Rama (opcional)"
                            value={form.data.branch}
                            onChange={(v) => form.setData('branch', v)}
                            error={form.errors.branch}
                            disabled={form.processing}
                            maxLength={100}
                        />
                        <Label htmlFor={`${id}-sex`}>Sexo (si aplica)</Label>
                        <Select
                            value={form.data.sex || 'unknown'}
                            disabled={form.processing}
                            onValueChange={(v) =>
                                form.setData('sex', v === 'unknown' ? '' : v)
                            }
                        >
                            <SelectTrigger id={`${id}-sex`} className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="unknown">
                                    No aplica / sin registrar
                                </SelectItem>
                                <SelectItem value="female">Femenino</SelectItem>
                                <SelectItem value="male">Masculino</SelectItem>
                                <SelectItem value="mixed">Mixto</SelectItem>
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.sex} />
                        <div className="grid gap-4 sm:grid-cols-2">
                            {(['min_age', 'max_age'] as const).map((key) => (
                                <RecordField
                                    key={key}
                                    label={
                                        key === 'min_age'
                                            ? 'Edad mínima'
                                            : 'Edad máxima'
                                    }
                                    value={form.data[key]}
                                    type="number"
                                    onChange={(v) => form.setData(key, v)}
                                    error={form.errors[key]}
                                    disabled={form.processing}
                                />
                            ))}
                        </div>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing
                                ? 'Guardando…'
                                : 'Guardar categoría'}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
