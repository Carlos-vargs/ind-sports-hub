import InputError from '@/Components/InputError';
import { updateNotifications } from '@/actions/App/Http/Controllers/ProfileController';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { PageProps } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import {
    BellRing,
    CircleCheck,
    ClipboardClock,
    FileCheck2,
    LoaderCircle,
    ShieldCheck,
    type LucideIcon,
} from 'lucide-react';
import { FormEventHandler } from 'react';

type NotificationPreferences = {
    institutional_updates: boolean;
    record_activity: boolean;
    reports_ready: boolean;
};

type NotificationPreferenceKey = keyof NotificationPreferences;

const DEFAULT_PREFERENCES: NotificationPreferences = {
    institutional_updates: true,
    record_activity: true,
    reports_ready: true,
};

const NOTIFICATION_OPTIONS: Array<{
    key: NotificationPreferenceKey;
    title: string;
    description: string;
    icon: LucideIcon;
}> = [
    {
        key: 'institutional_updates',
        title: 'Novedades institucionales',
        description:
            'Recibe avisos sobre cambios importantes y comunicados del sistema.',
        icon: BellRing,
    },
    {
        key: 'record_activity',
        title: 'Actividad en registros',
        description:
            'Recibe un aviso cuando haya movimientos relevantes en registros bajo tu responsabilidad.',
        icon: ClipboardClock,
    },
    {
        key: 'reports_ready',
        title: 'Reportes disponibles',
        description:
            'Te notificaremos cuando un reporte solicitado esté listo para consultar.',
        icon: FileCheck2,
    },
];

export default function NotificationPreferencesForm() {
    const user = usePage<PageProps>().props.auth.user;
    const {
        data,
        setData,
        put,
        processing,
        recentlySuccessful,
        errors,
        reset,
    } = useForm<NotificationPreferences>(
        user.notification_preferences ?? DEFAULT_PREFERENCES,
    );

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        put(updateNotifications.url(), { preserveScroll: true });
    };

    return (
        <form noValidate onSubmit={submit}>
            <Card className="rounded-lg">
                <CardHeader>
                    <CardTitle>Preferencias de notificación</CardTitle>
                    <CardDescription>
                        Elige qué actualizaciones deseas recibir por correo. Los
                        mensajes relacionados con seguridad permanecerán
                        activos.
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    <div className="max-w-xl space-y-2">
                        <Label htmlFor="notification_email">
                            Correo de notificaciones
                        </Label>
                        <Input
                            id="notification_email"
                            type="email"
                            value={user.email}
                            disabled
                        />
                        <p className="text-muted-foreground text-xs">
                            Puedes cambiar este correo desde la pestaña Cuenta.
                        </p>
                    </div>

                    <div className="divide-y rounded-lg border">
                        {NOTIFICATION_OPTIONS.map((option) => {
                            const Icon = option.icon;

                            return (
                                <div
                                    key={option.key}
                                    className="flex items-start gap-4 p-4 sm:items-center sm:p-5"
                                >
                                    <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg border">
                                        <Icon className="size-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <Label
                                            htmlFor={option.key}
                                            className="text-sm font-medium"
                                        >
                                            {option.title}
                                        </Label>
                                        <p
                                            id={`${option.key}-description`}
                                            className="text-muted-foreground mt-1 text-sm"
                                        >
                                            {option.description}
                                        </p>
                                        <InputError
                                            message={errors[option.key]}
                                            className="mt-1"
                                        />
                                    </div>
                                    <Switch
                                        id={option.key}
                                        checked={data[option.key]}
                                        onCheckedChange={(checked) =>
                                            setData(option.key, checked)
                                        }
                                        aria-describedby={`${option.key}-description`}
                                    />
                                </div>
                            );
                        })}

                        <div className="flex items-start gap-4 p-4 sm:items-center sm:p-5">
                            <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg border">
                                <ShieldCheck className="size-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <Label
                                    htmlFor="security_notifications"
                                    className="text-sm font-medium"
                                >
                                    Seguridad de la cuenta
                                </Label>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    Avisos de contraseña, acceso y cambios
                                    críticos en tu cuenta.
                                </p>
                            </div>
                            <Switch
                                id="security_notifications"
                                checked
                                disabled
                                aria-label="Notificaciones de seguridad activas"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                        {recentlySuccessful ? (
                            <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
                                <CircleCheck className="size-4" />
                                Preferencias guardadas
                            </span>
                        ) : null}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => reset()}
                            disabled={processing}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <LoaderCircle className="animate-spin" />
                            ) : null}
                            Guardar cambios
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </form>
    );
}
