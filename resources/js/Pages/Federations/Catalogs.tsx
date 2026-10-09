import InputError from '@/Components/InputError';
import { SportsCategory, typeLabel } from '@/components/sports/category-select';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import routes from '@/routes/federations/catalog';
import { useForm } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useId, useState } from 'react';
import { Modal, ModalActions, Pager } from '../Competitions/participation-ui';

type Base = {
    id: number;
    name: string;
    discipline: string;
    is_active: boolean;
    needs_review: boolean;
    types: SportsCategory[];
};
type Modality = { id: number; name: string; is_active: boolean };
export type CatalogProps = {
    categories: Base[];
    modalities: Modality[];
    canManageCategories: boolean;
    canManageModalities: boolean;
};
function CatalogForm({
    federation,
    kind,
    base,
    type,
    modality,
    onSaved,
}: {
    federation: number;
    kind: 'base' | 'type' | 'modality';
    base?: Base;
    type?: SportsCategory;
    modality?: Modality;
    onSaved: () => void;
}) {
    const id = useId();
    const form = useForm({
        name: kind === 'modality' ? (modality?.name ?? '') : (base?.name ?? ''),
        discipline: base?.discipline ?? '',
        type_label: type?.type_label ?? '',
        branch: type?.branch ?? '',
        sex: type?.sex ?? '',
        min_age: type?.min_age?.toString() ?? '',
        max_age: type?.max_age?.toString() ?? '',
        is_active:
            kind === 'type'
                ? (type?.is_active ?? true)
                : kind === 'modality'
                  ? (modality?.is_active ?? true)
                  : (base?.is_active ?? true),
    });
    const submit = () => {
        const options = { preserveScroll: true, onSuccess: onSaved };
        if (kind === 'base') {
            if (base)
                form.patch(
                    routes.categories.update.url({
                        federation,
                        categoryBase: base.id,
                    }),
                    options,
                );
            else form.post(routes.categories.store.url(federation), options);
        } else if (kind === 'type' && base) {
            if (type)
                form.patch(
                    routes.types.update.url({
                        federation,
                        categoryBase: base.id,
                        categoryType: type.id,
                    }),
                    options,
                );
            else
                form.post(
                    routes.types.store.url({
                        federation,
                        categoryBase: base.id,
                    }),
                    options,
                );
        } else if (kind === 'modality') {
            if (modality)
                form.patch(
                    routes.modalities.update.url({
                        federation,
                        modality: modality.id,
                    }),
                    options,
                );
            else form.post(routes.modalities.store.url(federation), options);
        }
    };
    return (
        <form
            id={id}
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
            className="space-y-4"
        >
            {kind !== 'type' && (
                <RecordField
                    label={
                        kind === 'base'
                            ? 'Nombre de la categoría'
                            : 'Nombre de la modalidad'
                    }
                    value={form.data.name}
                    required
                    onChange={(value) => form.setData('name', value)}
                    error={form.errors.name}
                />
            )}
            {kind === 'base' && (
                <RecordField
                    label="Disciplina de la categoría"
                    value={form.data.discipline}
                    required
                    onChange={(value) => form.setData('discipline', value)}
                    error={form.errors.discipline}
                />
            )}
            {kind === 'type' && (
                <>
                    <p className="font-semibold">
                        {base?.name} · {base?.discipline}
                    </p>
                    <RecordField
                        optional
                        label="Etiqueta del tipo"
                        value={form.data.type_label}
                        onChange={(value) => form.setData('type_label', value)}
                        error={form.errors.type_label}
                    />
                    <ChoiceField
                        labelOptional
                        label="Sexo del tipo"
                        optional
                        value={form.data.sex}
                        options={dictionaryOptions({
                            male: 'Masculino',
                            female: 'Femenino',
                            mixed: 'Mixto',
                        })}
                        onChange={(value) => form.setData('sex', value)}
                        error={form.errors.sex}
                    />
                    <RecordField
                        optional
                        label="Rama"
                        value={form.data.branch}
                        onChange={(value) => form.setData('branch', value)}
                        error={form.errors.branch}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                        {(['min_age', 'max_age'] as const).map((field) => (
                            <RecordField
                                optional
                                key={field}
                                label={
                                    field === 'min_age'
                                        ? 'Edad mínima'
                                        : 'Edad máxima'
                                }
                                type="number"
                                value={form.data[field]}
                                onChange={(value) => form.setData(field, value)}
                                error={form.errors[field]}
                            />
                        ))}
                    </div>
                </>
            )}
            <label htmlFor={`${id}-active`} className="flex items-center gap-2">
                <Checkbox
                    id={`${id}-active`}
                    disabled={form.processing}
                    aria-describedby={`${id}-active-help ${id}-active-error`}
                    aria-invalid={Boolean(form.errors.is_active)}
                    checked={form.data.is_active}
                    onCheckedChange={(checked) =>
                        form.setData('is_active', checked === true)
                    }
                />
                Disponible para nuevos registros
            </label>
            <p
                id={`${id}-active-help`}
                className="text-muted-foreground text-sm"
            >
                Al desactivarlo, conserva su historial y sus referencias
                existentes.
            </p>
            <InputError
                id={`${id}-active-error`}
                message={form.errors.is_active}
            />
            <ModalActions>
                <Button form={id} disabled={form.processing}>
                    Guardar{' '}
                    {kind === 'base'
                        ? 'categoría'
                        : kind === 'type'
                          ? 'tipo'
                          : 'modalidad'}
                </Button>
            </ModalActions>
        </form>
    );
}
export default function Catalogs({
    federation,
    categories,
    modalities,
    canManageCategories,
    canManageModalities,
}: CatalogProps & { federation: number }) {
    const [q, setQ] = useState('');
    const [page, setPage] = useState(1);
    const [view, setView] = useState<
        | 'base-new'
        | 'base-edit'
        | 'types'
        | 'type-new'
        | 'type-edit'
        | 'modality-new'
        | 'modality-edit'
    >();
    const [chosen, setChosen] = useState<Base>();
    const [type, setType] = useState<SportsCategory>();
    const [modality, setModality] = useState<Modality>();
    const base = categories.find((row) => row.id === chosen?.id) ?? chosen;
    const list = categories.filter((row) =>
        `${row.name} ${row.discipline}`
            .toLocaleLowerCase()
            .includes(q.trim().toLocaleLowerCase()),
    );
    const last = Math.max(1, Math.ceil(list.length / 12));
    const current = Math.min(page, last);
    return (
        <div className="space-y-4">
            {(canManageCategories || canManageModalities) && (
                <div className="flex flex-wrap justify-end gap-2">
                    {canManageModalities && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setView('modality-new')}
                        >
                            <Plus aria-hidden="true" />
                            Registrar modalidad
                        </Button>
                    )}
                    {canManageCategories && (
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setView('base-new')}
                        >
                            <Plus aria-hidden="true" />
                            Crear categoría
                        </Button>
                    )}
                </div>
            )}
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-center gap-2">
                    <h3 className="text-xl font-semibold">Categorías</h3>
                    <Badge
                        variant="secondary"
                        className="tabular-nums"
                        aria-live="polite"
                    >
                        {list.length}
                    </Badge>
                </div>
                <div className="relative w-full lg:w-64">
                    <Search
                        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                        aria-hidden="true"
                    />
                    <Input
                        type="search"
                        aria-label="Buscar categorías"
                        placeholder="Buscar categorías"
                        className="pl-9"
                        value={q}
                        onChange={(event) => {
                            setQ(event.target.value);
                            setPage(1);
                        }}
                    />
                </div>
            </div>
            <p className="text-muted-foreground text-sm">
                Registra cada categoría una vez y administra sus tipos por sexo,
                rama y edades.
            </p>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {list.slice((current - 1) * 12, current * 12).map((row) => (
                    <RecordSection
                        key={row.id}
                        title={row.name}
                        description={row.discipline}
                        className="dark:bg-card bg-white"
                    >
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">
                                {row.is_active ? 'Activo' : 'Inactivo'}
                            </Badge>
                            {row.needs_review && (
                                <Badge variant="outline">Por conciliar</Badge>
                            )}
                        </div>
                        <p>{row.types.length} tipos registrados</p>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setChosen(row);
                                    setView('types');
                                }}
                            >
                                Ver tipos
                            </Button>
                            {canManageCategories && (
                                <Button
                                    variant="ghost"
                                    onClick={() => {
                                        setChosen(row);
                                        setView('base-edit');
                                    }}
                                >
                                    Editar categoría
                                </Button>
                            )}
                        </div>
                    </RecordSection>
                ))}
            </div>
            <Pager
                page={{
                    data: [],
                    total: list.length,
                    current_page: current,
                    last_page: last,
                }}
                onPage={setPage}
            />
            <RecordSection
                title="Modalidades"
                description="Compartidas por los grupos nacionales y las pruebas de la federación."
                className="dark:bg-card bg-white"
            >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {modalities.map((row) => (
                        <div key={row.id} className="rounded-lg border p-4">
                            <p className="font-medium break-words">
                                {row.name}
                            </p>
                            <p className="text-muted-foreground text-sm">
                                {row.is_active ? 'Activo' : 'Inactivo'}
                            </p>
                            {canManageModalities && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-3"
                                    onClick={() => {
                                        setModality(row);
                                        setView('modality-edit');
                                    }}
                                >
                                    Editar modalidad
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
                {modalities.length === 0 && (
                    <p>No hay modalidades registradas.</p>
                )}
            </RecordSection>
            {view && (
                <Modal
                    title={
                        view === 'types'
                            ? `Tipos · ${base?.name}`
                            : view.startsWith('type')
                              ? 'Tipo de categoría'
                              : view.startsWith('modality')
                                ? 'Modalidad'
                                : 'Categoría'
                    }
                    size={view === 'types' ? 'compact' : 'default'}
                    description="Catálogo de esta federación. Los elementos inactivos conservan su historial."
                    onClose={() =>
                        setView(view.startsWith('type-') ? 'types' : undefined)
                    }
                >
                    {view === 'types' && base ? (
                        <div className="space-y-4">
                            {canManageCategories && (
                                <Button onClick={() => setView('type-new')}>
                                    Añadir tipo
                                </Button>
                            )}
                            <div className="grid gap-3 sm:grid-cols-2">
                                {base.types.map((row) => (
                                    <div
                                        key={row.id}
                                        className="flex min-w-0 flex-col items-start gap-2 rounded-lg border p-3 text-sm"
                                    >
                                        <p className="w-full font-medium break-words">
                                            {typeLabel(row)}
                                        </p>
                                        <Badge
                                            variant={
                                                row.is_active
                                                    ? 'secondary'
                                                    : 'outline'
                                            }
                                        >
                                            {row.is_active
                                                ? 'Activo'
                                                : 'Inactivo'}
                                        </Badge>
                                        {canManageCategories && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="mt-auto"
                                                onClick={() => {
                                                    setType(row);
                                                    setView('type-edit');
                                                }}
                                            >
                                                Editar tipo
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            {base.types.length === 0 && (
                                <p>
                                    Añade un tipo para utilizar esta categoría
                                    en los formularios.
                                </p>
                            )}
                        </div>
                    ) : (
                        <CatalogForm
                            key={view + String(type?.id) + String(base?.id)}
                            federation={federation}
                            kind={
                                view.startsWith('type')
                                    ? 'type'
                                    : view.startsWith('modality')
                                      ? 'modality'
                                      : 'base'
                            }
                            base={view === 'base-new' ? undefined : base}
                            type={view === 'type-edit' ? type : undefined}
                            modality={
                                view === 'modality-edit' ? modality : undefined
                            }
                            onSaved={() =>
                                setView(
                                    view.startsWith('type')
                                        ? 'types'
                                        : undefined,
                                )
                            }
                        />
                    )}
                </Modal>
            )}
        </div>
    );
}
