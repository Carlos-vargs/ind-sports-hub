import type { ReactNode } from 'react';

export function FilterActions({ children }: { children: ReactNode }) {
    return (
        <div className="flex flex-col gap-2">
            <span aria-hidden="true" className="text-sm leading-none">
                &nbsp;
            </span>
            {children}
        </div>
    );
}
