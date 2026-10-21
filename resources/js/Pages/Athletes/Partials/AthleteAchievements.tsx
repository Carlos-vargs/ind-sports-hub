import CategorySelect, {
    type SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField from '@/components/sports/choice-field';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import {
    RecordField,
    RecordSection,
    type AnnualReport,
} from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { formatCount } from '@/lib/display-number';
import routes from '@/routes/federations/athletes/performances';
import { useForm } from '@inertiajs/react';
import { useId, useState, type FormEvent } from 'react';

export type AthleteAchievement = AnnualReport & {
    id: number;
    federation_id?: number | null;
    scope: string | null;
    category_id: number | null;
    results: string | null;
    gold_medals: number | null;
    silver_medals: number | null;
    bronze_medals: number | null;
};
const scopes = [
    { value: 'municipal', label: 'Municipal' },
    { value: 'departmental', label: 'Departamental' },
    { value: 'regional', label: 'Regional territorial' },
    { value: 'national', label: 'Nacional' },
    { value: 'international', label: 'Internacional' },
];
const empty = {
    year: '',
    scope: '',
    category_id: '',
    results: '',
    gold_medals: '',
    silver_medals: '',
    bronze_medals: '',
    national_ranking: '',
    international_ranking: '',
    achievements: '',
};

export default function AthleteAchievements({
    federationId,
    athleteId,
    history,
    categories,
}: {
    federationId: number;
    athleteId: number;
    history: AthleteAchievement[];
    categories: SportsCategory[];
}) {
    const formId = useId();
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
                      scope: entry.scope ?? '',
                      category_id: String(entry.category_id ?? ''),
                      results: entry.results ?? '',
                      gold_medals: String(entry.gold_medals ?? ''),
                      silver_medals: String(entry.silver_medals ?? ''),
                      bronze_medals: String(entry.bronze_medals ?? ''),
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
                                    {(entry.federation_id == null ||
                                        entry.federation_id ===
                                            federationId) && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            aria-label={`Editar registro ${entry.id} del año ${entry.year}`}
                                            onClick={() => show(entry)}
                                        >
                                            Editar registro
                                        </Button>
                                    )}
                                </div>
                                <p className="text-muted-foreground text-sm break-words">
                                    Nacional:{' '}
                                    {entry.national_ranking ?? 'Sin registrar'}{' '}
                                    · Internacional:{' '}
                                    {entry.international_ranking ??
                                        'Sin registrar'}
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    {scopes.find(
                                        (scope) => scope.value === entry.scope,
                                    )?.label ?? 'Alcance sin registrar'}{' '}
                                    · Oro: {formatCount(entry.gold_medals)} ·
                                    Plata: {formatCount(entry.silver_medals)} ·
                                    Bronce: {formatCount(entry.bronze_medals)}
                                </p>
                                {entry.results && (
                                    <p className="text-sm whitespace-pre-wrap">
                                        {entry.results}
                                    </p>
                                )}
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
            {open && (
                <Modal
                    title={
                        editing === null
                            ? 'Registrar nuevo logro'
                            : 'Editar registro deportivo'
                    }
                    description="Registra al menos un logro, resultado, cantidad de medallas o ranking. El registro aparecerá en el historial del atleta."
                    onClose={() => {
                        if (!form.processing) setOpen(false);
                    }}
                >
                    <form
                        id={formId}
                        noValidate
                        onSubmit={submit}
                        className="space-y-5"
                    >
                        <RecordField
                            label="Año del logro"
                            type="year"
                            value={form.data.year}
                            onChange={(value) => form.setData('year', value)}
                            error={form.errors.year}
                            required
                            disabled={form.processing}
                        />
                        <ChoiceField
                            label="Alcance del logro"
                            labelOptional
                            optional
                            value={form.data.scope}
                            onChange={(value) => form.setData('scope', value)}
                            error={form.errors.scope}
                            disabled={form.processing}
                            options={scopes}
                        />
                        <p className="text-muted-foreground text-sm">
                            Registra las medallas de un mismo año y alcance. Si
                            mezclan alcances, sepáralas en registros distintos.
                            Sin alcance se conserva el historial, pero no suma
                            puntos.
                        </p>
                        <CategorySelect
                            categories={categories}
                            federationId={federationId}
                            value={form.data.category_id}
                            onChange={(v) => form.setData('category_id', v)}
                            error={form.errors.category_id}
                            disabled={form.processing}
                            allowCreate={false}
                        />
                        <RecordField
                            optional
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
                        <RecordField
                            optional
                            label="Resultado deportivo"
                            type="textarea"
                            maxLength={5000}
                            value={form.data.results}
                            onChange={(v) => form.setData('results', v)}
                            error={form.errors.results}
                            disabled={form.processing}
                        />
                        <div className="grid gap-4 sm:grid-cols-3">
                            {(
                                [
                                    'gold_medals',
                                    'silver_medals',
                                    'bronze_medals',
                                ] as const
                            ).map((key) => (
                                <RecordField
                                    optional
                                    key={key}
                                    label={
                                        key === 'gold_medals'
                                            ? 'Medallas de oro'
                                            : key === 'silver_medals'
                                              ? 'Medallas de plata'
                                              : 'Medallas de bronce'
                                    }
                                    type="number"
                                    value={form.data[key]}
                                    onChange={(v) => form.setData(key, v)}
                                    error={form.errors[key]}
                                    disabled={form.processing}
                                />
                            ))}
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <RecordField
                                optional
                                label="Ranking nacional"
                                value={form.data.national_ranking}
                                onChange={(value) =>
                                    form.setData('national_ranking', value)
                                }
                                error={form.errors.national_ranking}
                                disabled={form.processing}
                            />
                            <RecordField
                                optional
                                label="Ranking internacional"
                                value={form.data.international_ranking}
                                onChange={(value) =>
                                    form.setData('international_ranking', value)
                                }
                                error={form.errors.international_ranking}
                                disabled={form.processing}
                            />
                        </div>
                        <ModalActions>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                form={formId}
                                type="submit"
                                disabled={form.processing}
                            >
                                {form.processing
                                    ? 'Guardando…'
                                    : 'Guardar registro'}
                            </Button>
                        </ModalActions>
                    </form>
                </Modal>
            )}
        </>
    );
}
