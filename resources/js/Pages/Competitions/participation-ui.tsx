import InputError from '@/Components/InputError';
import {
    categoryLabel,
    SportsCategory,
} from '@/components/sports/category-select';
import ChoiceField from '@/components/sports/choice-field';
import { Button } from '@/components/ui/button';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import { ReactNode, useEffect, useId, useState } from 'react';
import { NamedOption, participationStatuses } from './types';

export type PageData<T> = {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
};
export type Candidate = {
    id: number;
    name: string;
    category_id: number | null;
    category: string | null;
    participant_id: number | null;
    status: string;
    trial_ids: number[];
};
export const statusNames: Record<string, string> = {
    available: 'Disponible',
    ...participationStatuses,
};
export function useRemote<T>(
    url: string | null,
    params: Record<string, string | number> = {},
    revision = 0,
) {
    const [data, setData] = useState<T>();
    const [loading, setLoading] = useState(Boolean(url));
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    const { props } = usePage();
    const key = JSON.stringify(params);
    useEffect(() => {
        if (!url) return;
        const controller = new AbortController();
        setLoading(true);
        setError('');
        axios
            .get<T>(url, { params: JSON.parse(key), signal: controller.signal })
            .then((response) => {
                if (!controller.signal.aborted) setData(response.data);
            })
            .catch((e) => {
                if (!controller.signal.aborted)
                    setError(
                        e.response?.data?.message ??
                            'No se pudo cargar la información. Intenta nuevamente.',
                    );
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [url, key, props, revision, retry]);
    return { data, loading, error, retry: () => setRetry((v) => v + 1) };
}
export function useSearch(value: string) {
    const [search, setSearch] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setSearch(value), 250);
        return () => clearTimeout(timer);
    }, [value]);
    return search;
}
export function LoadState({
    loading,
    error,
    retry,
}: {
    loading: boolean;
    error: string;
    retry: () => void;
}) {
    return (
        <div
            className={loading || error ? 'min-h-6' : 'sr-only'}
            role="status"
            aria-live="polite"
        >
            {loading && (
                <p className="text-muted-foreground text-sm">Cargando…</p>
            )}
            {error && (
                <div>
                    <InputError message={error} />
                    <Button type="button" variant="outline" onClick={retry}>
                        Reintentar
                    </Button>
                </div>
            )}
        </div>
    );
}
export function Pager({
    page,
    onPage,
    disabled,
}: {
    page?: PageData<unknown>;
    onPage: (page: number) => void;
    disabled?: boolean;
}) {
    if (!page) return null;
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
                {page.total} registros · Página {page.current_page} de{' '}
                {page.last_page}
            </span>
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="outline"
                    disabled={disabled || page.current_page <= 1}
                    onClick={() => onPage(page.current_page - 1)}
                >
                    Anterior
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={disabled || page.current_page >= page.last_page}
                    onClick={() => onPage(page.current_page + 1)}
                >
                    Siguiente
                </Button>
            </div>
        </div>
    );
}
export function FiltersCard({ children }: { children: ReactNode }) {
    return (
        <Card className="dark:bg-card rounded-lg border bg-white shadow-none">
            <CardContent className="space-y-3">{children}</CardContent>
        </Card>
    );
}

export function Filters({
    q,
    setQ,
    category,
    setCategory,
    categories,
    status,
    setStatus,
    includeAvailable = false,
    children,
}: {
    q: string;
    setQ: (q: string) => void;
    category?: string;
    setCategory?: (v: string) => void;
    categories?: NamedOption[];
    status?: string;
    setStatus?: (v: string) => void;
    includeAvailable?: boolean;
    children?: ReactNode;
}) {
    const id = useId();
    return (
        <div
            className={`grid min-w-0 gap-3 ${setCategory && (setStatus || children) ? 'sm:grid-cols-3' : setCategory || setStatus ? 'sm:grid-cols-2' : 'grid-cols-1'}`}
        >
            <div className="space-y-2">
                <Label htmlFor={id}>Buscar por nombre</Label>
                <Input
                    id={id}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Escribe un nombre"
                />
            </div>
            {setCategory && (
                <ChoiceField
                    label="Filtrar categoría"
                    emptyLabel="Todas las categorías"
                    value={category ?? ''}
                    options={(categories ?? []).map((item) => ({
                        value: String(item.id),
                        label:
                            'discipline' in item
                                ? categoryLabel(item as SportsCategory)
                                : item.name,
                    }))}
                    onChange={setCategory}
                    optional
                />
            )}
            {children}
            {setStatus && (
                <ChoiceField
                    label="Filtrar participación"
                    emptyLabel="Todas las participaciones"
                    value={status ?? ''}
                    options={Object.entries(statusNames)
                        .filter(
                            ([key]) => includeAvailable || key !== 'available',
                        )
                        .map(([value, label]) => ({ value, label }))}
                    onChange={setStatus}
                    optional
                />
            )}
        </div>
    );
}
export { Modal, ModalActions } from '@/components/sports/form-modal';
export function PersonCard({
    name,
    category,
    status,
    children,
    className = '',
    compact = false,
}: {
    className?: string;
    compact?: boolean;
    name: string;
    category?: string | null;
    status: string;
    children?: ReactNode;
}) {
    return (
        <div
            className={`dark:bg-card flex flex-col rounded-lg border bg-white ${compact ? 'gap-2 p-3' : 'min-h-44 p-4'} ${className || 'h-full'}`}
        >
            <div className={`flex items-start ${compact ? 'gap-2' : 'gap-3'}`}>
                <span
                    aria-hidden="true"
                    className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-full font-medium"
                >
                    {name
                        .split(' ')
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((v) => v[0])
                        .join('')}
                </span>
                <div className="min-w-0">
                    <p
                        className={`line-clamp-2 leading-5 font-medium break-words ${compact ? '' : 'h-10'}`}
                        title={name}
                    >
                        {name || 'Nombre por confirmar'}
                    </p>
                    <p
                        className={`text-muted-foreground line-clamp-2 text-sm leading-5 ${compact ? '' : 'h-10'}`}
                        title={category ?? undefined}
                    >
                        {category || 'Sin categoría registrada'}
                    </p>
                    <p
                        className={`line-clamp-1 text-sm ${compact ? '' : 'h-5'}`}
                    >
                        {statusNames[status] ??
                            (status || 'Estado por confirmar')}
                    </p>
                </div>
            </div>
            {children && (
                <div className={compact ? undefined : 'mt-3'}>{children}</div>
            )}
        </div>
    );
}

export function Disclosure({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    return (
        <details
            className="rounded-lg border p-3"
            onToggle={(event) => setOpen(event.currentTarget.open)}
        >
            <summary className="cursor-pointer text-sm">{title}</summary>
            {open && <div className="mt-3">{children}</div>}
        </details>
    );
}
