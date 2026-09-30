import {
    RecordField,
    RecordSection,
    type AnnualReport,
} from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import routes from '@/routes/federations/athletes/performances';
import { useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

export type AthleteAchievement = AnnualReport & { id: number };
const empty = {
    year: '',
    national_ranking: '',
    international_ranking: '',
    achievements: '',
};

export default function AthleteAchievements({
    federationId,
    athleteId,
    history,
}: {
    federationId: number;
    athleteId: number;
    history: AthleteAchievement[];
}) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<number | null>(null);
    const [saved, setSaved] = useState(false);
    const form = useForm({ ...empty });
    const show = (entry?: AthleteAchievement) => {
        setEditing(entry?.id ?? null);
        form.clearErrors();
        form.setData(
            entry
                ? {
                      year: String(entry.year),
                      national_ranking: entry.national_ranking ?? '',
                      international_ranking: entry.international_ranking ?? '',
                      achievements: entry.achievements ?? '',
                  }
                : { ...empty },
        );
        setSaved(false);
        setOpen(true);
    };
    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                form.reset();
                setSaved(true);
            },
        };
        if (editing !== null)
            form.patch(
                routes.update.url({
                    federation: federationId,
                    athlete: athleteId,
                    performance: editing,
                }),
                options,
            );
        else
            form.post(
                routes.store.url({
                    federation: federationId,
                    athlete: athleteId,
                }),
                options,
            );
    };
    return (
        <>
            <RecordSection
                title="Historial anual"
                description="Registra cada logro sin reemplazar los anteriores. Puedes agregar varios en el mismo año."
            >
                <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" onClick={() => show()}>
                        Registrar nuevo logro
                    </Button>
                    {saved && (
                        <p
                            role="status"
                            className="text-muted-foreground text-sm"
                        >
                            Registro guardado en el historial.
                        </p>
                    )}
                </div>
                {history.length ? (
                    <ul className="space-y-3">
                        {history.map((entry) => (
                            <li
                                key={entry.id}
                                className="space-y-3 rounded-md border p-4"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="font-semibold">
                                        {entry.year}
                                    </h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        aria-label={`Editar registro ${entry.id} del año ${entry.year}`}
                                        onClick={() => show(entry)}
                                    >
                                        Editar registro
                                    </Button>
                                </div>
                                <p className="text-muted-foreground text-sm break-words">
                                    Nacional:{' '}
                                    {entry.national_ranking ?? 'Sin registrar'}{' '}
                                    · Internacional:{' '}
                                    {entry.international_ranking ??
                                        'Sin registrar'}
                                </p>
                                <p className="text-sm break-words whitespace-pre-wrap">
                                    {entry.achievements ??
                                        'Logro sin registrar'}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground text-sm">
                        Todavía no hay logros ni rankings registrados.
                    </p>
                )}
            </RecordSection>
            <Dialog
                open={open}
                onOpenChange={(value) => {
                    if (!form.processing) setOpen(value);
                }}
            >
                <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editing === null
                                ? 'Registrar nuevo logro'
                                : 'Editar registro deportivo'}
                        </DialogTitle>
                        <DialogDescription>
                            El registro se guarda directamente y aparecerá en el
                            historial del atleta.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submit} className="space-y-5">
                        <RecordField
                            label="Año del logro"
                            type="number"
                            value={form.data.year}
                            onChange={(value) => form.setData('year', value)}
                            error={form.errors.year}
                            required
                            disabled={form.processing}
                        />
                        <RecordField
                            label="Logro deportivo"
                            type="textarea"
                            maxLength={5000}
                            value={form.data.achievements}
                            onChange={(value) =>
                                form.setData('achievements', value)
                            }
                            error={form.errors.achievements}
                            disabled={form.processing}
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
                            <RecordField
                                label="Ranking nacional"
                                value={form.data.national_ranking}
                                onChange={(value) =>
                                    form.setData('national_ranking', value)
                                }
                                error={form.errors.national_ranking}
                                disabled={form.processing}
                            />
                            <RecordField
                                label="Ranking internacional"
                                value={form.data.international_ranking}
                                onChange={(value) =>
                                    form.setData('international_ranking', value)
                                }
                                error={form.errors.international_ranking}
                                disabled={form.processing}
                            />
                        </div>
                        <div className="flex flex-wrap justify-end gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing
                                    ? 'Guardando…'
                                    : 'Guardar registro'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
