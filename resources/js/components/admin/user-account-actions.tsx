import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import statusRoutes from '@/routes/admin/users/status';
import { useForm } from '@inertiajs/react';
import axios from 'axios';
import { History, LockKeyhole, LockKeyholeOpen } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HistoryPage {
    data: {
        id: number;
        action: 'blocked' | 'enabled';
        reason: string | null;
        actor: string | null;
        created_at: string;
    }[];
    current_page: number;
    last_page: number;
}

export function UserAccountActions({
    user,
    ownAccount,
}: {
    user: { id: number; name: string; blocked_at: string | null };
    ownAccount: boolean;
}) {
    const [open, setOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [history, setHistory] = useState<HistoryPage | null>(null);
    const [page, setPage] = useState(1);
    const [historyError, setHistoryError] = useState(false);
    const [retry, setRetry] = useState(0);
    const [message, setMessage] = useState('');
    const form = useForm({ blocked: !user.blocked_at, reason: '' });

    useEffect(() => {
        if (!historyOpen) return;
        const controller = new AbortController();
        setHistory(null);
        setHistoryError(false);
        axios
            .get<HistoryPage>(
                statusRoutes.history.url(user.id, { query: { page } }),
                { signal: controller.signal },
            )
            .then(({ data }) => setHistory(data))
            .catch((error) => {
                if (!axios.isCancel(error)) setHistoryError(true);
            });
        return () => controller.abort();
    }, [historyOpen, page, retry, user.id]);

    return (
        <>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span
                        className="inline-flex"
                        tabIndex={
                            ownAccount && !user.blocked_at ? 0 : undefined
                        }
                    >
                        <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label={
                                user.blocked_at ? 'Reactivar' : 'Bloquear'
                            }
                            disabled={ownAccount && !user.blocked_at}
                            onClick={() => {
                                form.setData({
                                    blocked: !user.blocked_at,
                                    reason: '',
                                });
                                form.clearErrors();
                                setMessage('');
                                setOpen(true);
                            }}
                        >
                            {user.blocked_at ? (
                                <LockKeyholeOpen aria-hidden="true" />
                            ) : (
                                <LockKeyhole aria-hidden="true" />
                            )}
                        </Button>
                    </span>
                </TooltipTrigger>
                <TooltipContent>
                    {ownAccount && !user.blocked_at
                        ? 'No puedes bloquear tu propia cuenta'
                        : user.blocked_at
                          ? 'Reactivar cuenta'
                          : 'Bloquear cuenta'}
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Historial"
                        onClick={() => {
                            setPage(1);
                            setHistoryOpen(true);
                        }}
                    >
                        <History aria-hidden="true" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>Historial de cuenta</TooltipContent>
            </Tooltip>
            {message && (
                <span role="status" className="text-sm">
                    {message}
                </span>
            )}
            <Dialog
                open={open}
                onOpenChange={(value) => {
                    if (!form.processing) setOpen(value);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {form.data.blocked
                                ? 'Bloquear cuenta'
                                : 'Reactivar cuenta'}
                        </DialogTitle>
                        <DialogDescription>
                            {user.name}.{' '}
                            {form.data.blocked
                                ? 'Se cerrarán sus sesiones y no podrá iniciar sesión hasta que se reactive su cuenta.'
                                : 'La cuenta podrá volver a iniciar sesión con sus accesos actuales.'}
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        noValidate
                        className="space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(statusRoutes.update.url(user.id), {
                                preserveScroll: true,
                                onSuccess: () => {
                                    setOpen(false);
                                    setMessage(
                                        form.data.blocked
                                            ? 'Cuenta bloqueada.'
                                            : 'Cuenta reactivada.',
                                    );
                                },
                            });
                        }}
                    >
                        {form.data.blocked && (
                            <div className="space-y-2">
                                <Label htmlFor={`block-reason-${user.id}`}>
                                    Motivo del bloqueo
                                </Label>
                                <Textarea
                                    id={`block-reason-${user.id}`}
                                    value={form.data.reason}
                                    onChange={(event) =>
                                        form.setData(
                                            'reason',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={1000}
                                    required
                                    disabled={form.processing}
                                    aria-invalid={!!form.errors.reason}
                                    aria-describedby={`block-error-${user.id}`}
                                />
                            </div>
                        )}
                        <div id={`block-error-${user.id}`}>
                            <InputError
                                message={
                                    form.errors.reason || form.errors.blocked
                                }
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                variant={
                                    form.data.blocked
                                        ? 'destructive'
                                        : 'default'
                                }
                                disabled={form.processing}
                            >
                                {form.processing
                                    ? 'Guardando…'
                                    : form.data.blocked
                                      ? 'Bloquear cuenta'
                                      : 'Reactivar cuenta'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Historial de cuenta</DialogTitle>
                        <DialogDescription>{user.name}</DialogDescription>
                    </DialogHeader>
                    <div
                        className="max-h-[60vh] space-y-4 overflow-y-auto"
                        aria-live="polite"
                        aria-busy={!history && !historyError}
                    >
                        {historyError ? (
                            <div>
                                <p>No se pudo cargar el historial.</p>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setRetry((value) => value + 1)
                                    }
                                >
                                    Reintentar
                                </Button>
                            </div>
                        ) : !history ? (
                            <p>Cargando historial…</p>
                        ) : history.data.length ? (
                            history.data.map((change) => (
                                <div
                                    key={change.id}
                                    className="space-y-1 border-b pb-3 text-sm"
                                >
                                    <p className="font-medium">
                                        {change.action === 'blocked'
                                            ? 'Cuenta bloqueada'
                                            : 'Cuenta reactivada'}
                                    </p>
                                    <p className="text-muted-foreground">
                                        {change.actor ?? 'Usuario eliminado'} ·{' '}
                                        {new Date(
                                            change.created_at,
                                        ).toLocaleString('es-NI')}
                                    </p>
                                    {change.reason && (
                                        <p className="break-words whitespace-pre-wrap">
                                            {change.reason}
                                        </p>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p>
                                No hay bloqueos ni reactivaciones registrados.
                            </p>
                        )}
                    </div>
                    {history && history.last_page > 1 && (
                        <nav
                            aria-label="Paginación del historial"
                            className="flex items-center justify-between gap-2"
                        >
                            <Button
                                variant="outline"
                                disabled={page <= 1}
                                onClick={() => setPage(page - 1)}
                            >
                                Anterior
                            </Button>
                            <span className="text-sm">
                                {history.current_page} / {history.last_page}
                            </span>
                            <Button
                                variant="outline"
                                disabled={page >= history.last_page}
                                onClick={() => setPage(page + 1)}
                            >
                                Siguiente
                            </Button>
                        </nav>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
