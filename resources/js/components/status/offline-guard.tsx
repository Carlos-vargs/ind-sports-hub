import { StatusState } from '@/components/status/status-state';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { check } from '@/routes/connection';
import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

export function OfflineGuard() {
    const [offline, setOffline] = useState(() => !navigator.onLine);
    const [checking, setChecking] = useState(false);
    const [feedback, setFeedback] = useState('');
    const pending = useRef<AbortController | null>(null);
    const returnFocus = useRef<HTMLElement | null>(null);
    const verify = useCallback(async () => {
        if (pending.current) return;
        const controller = new AbortController();
        pending.current = controller;
        setChecking(true);
        setFeedback('');
        const timeout = window.setTimeout(() => controller.abort(), 5000);
        try {
            // Any HTTP response proves reachability; 503/500 must not be called offline.
            await fetch(check.url(), {
                cache: 'no-store',
                signal: controller.signal,
            });
            setOffline(!navigator.onLine);
        } catch {
            setFeedback(
                'No pudimos conectar con el sistema. Comprueba tu red e inténtalo nuevamente.',
            );
        } finally {
            window.clearTimeout(timeout);
            pending.current = null;
            setChecking(false);
        }
    }, []);
    useEffect(() => {
        const disconnected = () => {
            setOffline(true);
            setFeedback('');
        };
        const connected = () => {
            void verify();
        };
        window.addEventListener('offline', disconnected);
        window.addEventListener('online', connected);
        const stopVisits = router.on('before', () => {
            if (!navigator.onLine) {
                disconnected();
                return false;
            }
        });
        return () => {
            window.removeEventListener('offline', disconnected);
            window.removeEventListener('online', connected);
            stopVisits();
            pending.current?.abort();
        };
    }, [verify]);
    return (
        <Dialog open={offline}>
            <DialogContent
                showCloseButton={false}
                onOpenAutoFocus={() => {
                    returnFocus.current =
                        document.activeElement instanceof HTMLElement
                            ? document.activeElement
                            : null;
                }}
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    returnFocus.current?.focus();
                }}
                onEscapeKeyDown={(event) => event.preventDefault()}
                onPointerDownOutside={(event) => event.preventDefault()}
            >
                <DialogTitle className="sr-only">No hay conexión</DialogTitle>
                <DialogDescription className="sr-only">
                    La página y tus datos permanecen abiertos. Comprueba la
                    conexión para continuar.
                </DialogDescription>
                <StatusState
                    variant="offline"
                    actions={
                        <Button
                            onClick={() => void verify()}
                            disabled={checking}
                        >
                            {checking ? 'Comprobando…' : 'Reintentar conexión'}
                        </Button>
                    }
                />
                <p
                    role="status"
                    className="text-muted-foreground text-center text-sm"
                >
                    {feedback}
                </p>
            </DialogContent>
        </Dialog>
    );
}
