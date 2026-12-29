import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from 'cn';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const FooterContext = createContext<HTMLElement | null>(null);
export function ModalActions({ children }: { children: ReactNode }) {
    const host = useContext(FooterContext);
    return host ? (
        createPortal(
            <div className="bg-background flex flex-wrap justify-end gap-3 border-t pt-3">
                {children}
            </div>,
            host,
        )
    ) : (
        <div className="flex flex-wrap justify-end gap-3">{children}</div>
    );
}
export function Modal({
    title,
    description = 'Revisa la información antes de guardar.',
    open = true,
    size = 'default',
    onClose,
    children,
    onCloseAutoFocus,
    notifications,
}: {
    title: string;
    description?: string;
    open?: boolean;
    size?: 'default' | 'compact' | 'wide';
    onClose: () => void;
    onCloseAutoFocus?: (event: Event) => void;
    notifications?: ReactNode;
    children: ReactNode;
}) {
    const [footer, setFooter] = useState<HTMLDivElement | null>(null);
    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                if (!value) onClose();
            }}
        >
            <DialogContent
                onCloseAutoFocus={onCloseAutoFocus}
                className={cn(
                    'dark:bg-card flex h-dvh max-h-dvh! w-full! max-w-none! flex-col gap-4 overflow-hidden rounded-none! bg-white p-4! max-sm:top-0! max-sm:left-0! max-sm:translate-x-0! max-sm:translate-y-0! sm:h-auto sm:w-[calc(100%-2rem)]! sm:rounded-lg! sm:p-6!',
                    size === 'wide'
                        ? 'sm:max-h-[95dvh]! sm:max-w-7xl!'
                        : size === 'compact'
                          ? 'sm:max-h-[90dvh]! sm:max-w-2xl!'
                          : 'sm:max-h-[90dvh]! sm:max-w-5xl!',
                )}
            >
                {notifications}
                <DialogHeader className="shrink-0 pr-8">
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <FooterContext.Provider value={footer}>
                    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-1">
                        {children}
                    </div>
                    <div className="shrink-0" ref={setFooter} />
                </FooterContext.Provider>
            </DialogContent>
        </Dialog>
    );
}
