import { AlertCircle, X } from 'lucide-react';
import { Toast } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';

export default function ResultNotification({ message }: { message: string }) {
    const [open, setOpen] = useState(true);
    const viewport = useRef<HTMLOListElement>(null);
    useEffect(() => {
        const element = viewport.current;
        if (!element) return;
        // The top layer escapes Dialog's transform while retaining its focus scope.
        if (open) element.showPopover();
        else element.hidePopover();
        return () => {
            if (element.matches(':popover-open')) element.hidePopover();
        };
    }, [open]);
    return (
        <div className="contents [&>[role=region]]:contents">
            <Toast.Provider duration={6000} label="Notificación">
                <Toast.Root
                    open={open}
                    onOpenChange={setOpen}
                    type="foreground"
                    aria-label="No se pudieron guardar los cambios"
                    data-result-notification
                    className="border-destructive/40 bg-background text-foreground focus-visible:ring-ring motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-right-4 motion-safe:data-[state=open]:fade-in-0 pointer-events-auto relative grid grid-cols-[1.25rem_1fr] gap-x-3 gap-y-1 rounded-lg border p-4 pr-12 text-sm shadow-lg outline-none focus-visible:ring-2"
                >
                    <AlertCircle
                        aria-hidden="true"
                        className="text-destructive row-span-2 size-5"
                    />
                    <Toast.Title className="text-destructive font-semibold">
                        No se pudieron guardar los cambios
                    </Toast.Title>
                    <Toast.Description className="col-start-2 leading-relaxed [overflow-wrap:anywhere]">
                        {message}
                    </Toast.Description>
                    <Toast.Close
                        aria-label="Cerrar notificación"
                        className="text-muted-foreground hover:bg-muted focus-visible:ring-ring absolute top-1 right-1 flex size-9 items-center justify-center rounded-md outline-none focus-visible:ring-2"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </Toast.Close>
                </Toast.Root>
                <Toast.Viewport
                    ref={viewport}
                    popover="manual"
                    label="Notificaciones ({hotkey})"
                    className="pointer-events-none fixed inset-auto top-4 right-4 m-0 w-[calc(100vw-2rem)] max-w-sm list-none overflow-visible border-0 bg-transparent p-0 text-inherit outline-none"
                />
            </Toast.Provider>
        </div>
    );
}
