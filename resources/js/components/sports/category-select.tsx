import InputError from '@/Components/InputError';
import ChoiceField from '@/components/sports/choice-field';
import routes from '@/routes/federations';
import { Link } from '@inertiajs/react';
import { useState } from 'react';

export type SportsCategory = {
    id: number;
    name: string;
    discipline: string;
    branch: string | null;
    sex: string | null;
    min_age: number | null;
    max_age: number | null;
    base_id?: number;
    type_label?: string | null;
    is_active?: boolean;
    base?: {
        id: number;
        name: string;
        discipline: string;
        is_active: boolean;
    } | null;
};
export function typeLabel(category: SportsCategory) {
    return (
        [
            category.type_label,
            category.sex === 'female'
                ? 'Femenino'
                : category.sex === 'male'
                  ? 'Masculino'
                  : category.sex === 'mixed'
                    ? 'Mixto'
                    : null,
            category.branch,
            category.min_age != null || category.max_age != null
                ? `${category.min_age ?? '—'}–${category.max_age ?? '—'} años`
                : null,
        ]
            .filter(Boolean)
            .join(' · ') || 'Sin especificar'
    );
}
export function categoryLabel(category: SportsCategory) {
    return `${category.base?.name ?? category.name} · ${category.base?.discipline ?? category.discipline} · ${typeLabel(category)}`;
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
    const [chosenBase, setChosenBase] = useState('');
    const selected = categories.find(
        (category) => String(category.id) === value,
    );
    const key = (category: SportsCategory) =>
        String(category.base_id ?? category.id);
    const choices = categories.filter(
        (category) =>
            String(category.id) === value ||
            (category.is_active !== false &&
                category.base?.is_active !== false &&
                (discipline === undefined ||
                    (
                        category.base?.discipline ?? category.discipline
                    ).toLowerCase() === discipline.trim().toLowerCase())),
    );
    const base = selected ? key(selected) : chosenBase;
    const bases = Array.from(
        new Map(
            choices.map((category) => [
                key(category),
                {
                    value: key(category),
                    label: `${category.base?.name ?? category.name} · ${category.base?.discipline ?? category.discipline}`,
                },
            ]),
        ).values(),
    );
    return (
        <div className="space-y-3">
            <ChoiceField
                labelOptional
                label="Categoría deportiva"
                options={bases}
                value={base}
                optional
                disabled={disabled}
                onChange={(id) => {
                    setChosenBase(id);
                    onChange('');
                }}
            />
            <ChoiceField
                labelOptional
                label="Tipo de categoría"
                options={choices
                    .filter((category) => key(category) === base)
                    .map((category) => ({
                        value: String(category.id),
                        label:
                            typeLabel(category) +
                            (category.is_active === false ||
                            category.base?.is_active === false
                                ? ' · Inactivo'
                                : ''),
                    }))}
                value={value}
                optional
                disabled={disabled || !base}
                onChange={onChange}
            />
            <InputError message={error} />
            {allowCreate && federationId > 0 && (
                <Link
                    className="text-primary text-sm underline underline-offset-4"
                    href={routes.show.url(federationId, {
                        query: { tab: 'catalogs' },
                    })}
                >
                    Administrar categorías y modalidades
                </Link>
            )}
        </div>
    );
}
