export function Brand({ compact = false }: { compact?: boolean }) {
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            <span
                className={
                    compact
                        ? 'flex h-9 w-10 shrink-0 items-center rounded-md p-1'
                        : 'flex h-11 w-20 shrink-0 items-center rounded-md p-1'
                }
            >
                <img
                    src="/logo-ind.png"
                    alt="Instituto Nicaragüense de Deportes"
                    className="size-full object-contain"
                />
            </span>
            {!compact && (
                <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm font-semibold">
                        Sistema Deportivo
                    </span>
                    <span className="text-muted-foreground block truncate text-xs">
                        Gestión institucional
                    </span>
                </span>
            )}
        </div>
    );
}
