export function Brand({
    compact = false,
    federationName,
}: {
    compact?: boolean;
    federationName?: string;
}) {
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            <span
                className={
                    compact
                        ? 'flex h-9 w-8 shrink-0 items-center rounded-md p-1'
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
                <span className="min-w-0 flex-1">
                    <span
                        className="line-clamp-2 text-sm leading-4 font-semibold [overflow-wrap:anywhere]"
                        title={federationName}
                    >
                        {federationName ?? 'Sistema Deportivo'}
                    </span>
                    <span className="text-muted-foreground block truncate text-xs leading-4">
                        {federationName
                            ? 'Sistema Deportivo · IND'
                            : 'Gestión institucional'}
                    </span>
                </span>
            )}
        </div>
    );
}
