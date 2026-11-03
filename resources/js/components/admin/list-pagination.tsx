import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';

export type AdminPage<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export function ListPagination({
    page,
    label,
}: {
    page: AdminPage<unknown>;
    label: string;
}) {
    return (
        <nav
            aria-label={`Paginación de ${label}`}
            className="flex flex-wrap items-center justify-between gap-4"
        >
            <span className="text-sm">
                Página {page.current_page} de {page.last_page}
            </span>
            <div className="flex gap-2">
                {page.prev_page_url && (
                    <Button variant="outline" asChild>
                        <Link href={page.prev_page_url}>Anterior</Link>
                    </Button>
                )}
                {page.next_page_url && (
                    <Button variant="outline" asChild>
                        <Link href={page.next_page_url}>Siguiente</Link>
                    </Button>
                )}
            </div>
        </nav>
    );
}
