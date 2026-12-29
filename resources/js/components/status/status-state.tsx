import { WifiOff } from 'lucide-react';
import { ReactNode, useId } from 'react';

export type StatusVariant =
    'not-found' | 'maintenance' | 'disabled' | 'forbidden' | 'offline';
export type Availability = {
    state: 'available' | 'maintenance' | 'disabled';
    message: string | null;
};

export const statusCopy: Record<
    StatusVariant,
    { title: string; description: string }
> = {
    'not-found': {
        title: 'Página no encontrada',
        description: 'La página que buscas no existe o ya no está disponible.',
    },
    maintenance: {
        title: 'Estamos en mantenimiento',
        description:
            'Estamos realizando mejoras. Esta funcionalidad volverá a estar disponible pronto.',
    },
    disabled: {
        title: 'Funcionalidad no habilitada',
        description:
            'Esta funcionalidad no está habilitada por el momento. Puedes continuar en las otras secciones del sistema.',
    },
    forbidden: {
        title: 'No tienes permiso para acceder',
        description:
            'Tu cuenta no tiene acceso a este contenido. Si necesitas utilizarlo, comunícate con la administración del sistema.',
    },
    offline: {
        title: 'No hay conexión',
        description:
            'Comprueba tu conexión a internet. Conservaremos lo que estabas escribiendo mientras esta página permanezca abierta.',
    },
};

export function StatusState({
    variant,
    title,
    description,
    actions,
    presentation = 'block',
}: {
    variant: StatusVariant;
    title?: string;
    description?: string | null;
    actions?: ReactNode;
    presentation?: 'page' | 'block';
}) {
    const headingId = useId();
    const copy = statusCopy[variant];
    const compact =
        variant === 'disabled' ||
        variant === 'forbidden' ||
        variant === 'offline';
    return (
        <section
            aria-labelledby={headingId}
            className={`flex w-full flex-col items-center justify-center px-5 text-center ${presentation === 'page' ? 'min-h-[65dvh] py-12' : 'py-8'}`}
        >
            {variant === 'offline' ? (
                <div
                    className="bg-muted text-foreground flex size-8 items-center justify-center rounded-lg"
                    aria-hidden="true"
                >
                    <WifiOff className="size-4" />
                </div>
            ) : variant === 'maintenance' ? (
                <img
                    src="/images/status/maintenance.svg"
                    alt=""
                    width={500}
                    height={487}
                    className={`h-auto max-w-full dark:hue-rotate-180 dark:invert ${presentation === 'page' ? 'w-[200px]' : 'w-36'}`}
                />
            ) : compact ? (
                <img
                    src="/images/status/blocked.svg"
                    alt=""
                    width={550}
                    height={198}
                    className="h-[58px] w-40 max-w-full object-contain"
                />
            ) : (
                <img
                    src="/images/status/not-found.svg"
                    alt=""
                    width={550}
                    height={198}
                    className={`h-auto max-w-full ${presentation === 'page' ? 'mb-12 w-[500px] sm:mb-20' : 'mb-8 w-64'}`}
                />
            )}
            <h2
                id={headingId}
                className={`tracking-tight ${compact ? 'mt-4 text-base font-medium' : variant === 'maintenance' ? 'mt-5 text-2xl font-semibold' : 'text-4xl font-normal'}`}
            >
                {title ?? (variant === 'not-found' ? '¡Ups!' : copy.title)}
            </h2>
            <p
                className={
                    variant === 'not-found'
                        ? 'text-foreground mt-6 max-w-lg text-lg leading-7 sm:text-xl'
                        : `text-muted-foreground text-sm leading-6 ${compact ? 'mt-2 max-w-xs' : 'mt-3 max-w-md'}`
                }
            >
                {description ?? copy.description}
            </p>
            {actions && (
                <div
                    className={`flex flex-wrap justify-center gap-3 ${compact ? 'mt-4' : 'mt-6'}`}
                >
                    {actions}
                </div>
            )}
        </section>
    );
}
