import { Card } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function SummaryCards({ children }: { children: ReactNode }) {
    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-none">
            <div className="bg-border grid grid-cols-2 gap-px xl:grid-cols-4">
                {children}
            </div>
        </Card>
    );
}

export function SummaryCard({
    title,
    icon: Icon,
    tone,
    count,
    value,
    secondary,
    valueSlot,
}: {
    title: string;
    icon: LucideIcon;
    tone: string;
    count?: ReactNode;
    value: ReactNode;
    secondary?: ReactNode;
    valueSlot?: string;
}) {
    return (
        <div
            role="group"
            aria-label={title}
            className="bg-card text-card-foreground row-span-2 grid min-w-0 grid-rows-subgrid gap-0"
        >
            <div className="flex min-h-[45px] min-w-0 items-center gap-2 border-b px-4 py-2">
                <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-md ${tone}`}
                >
                    <Icon className="size-4" aria-hidden="true" />
                </span>
                <h3 className="min-w-0 text-sm leading-snug font-medium wrap-anywhere">
                    {title}
                </h3>
                {count != null && (
                    <span className="text-muted-foreground ml-auto min-w-0 text-sm wrap-anywhere tabular-nums">
                        {count}
                    </span>
                )}
            </div>
            <div className="min-h-[76px] min-w-0 space-y-1 px-4 py-3 wrap-anywhere">
                <p
                    data-slot={valueSlot}
                    className="text-lg font-semibold tabular-nums"
                >
                    {value}
                </p>
                {secondary != null && (
                    <div className="text-muted-foreground text-sm">
                        {secondary}
                    </div>
                )}
            </div>
        </div>
    );
}
