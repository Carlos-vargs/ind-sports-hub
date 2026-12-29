import {
    StatusState,
    StatusVariant,
    statusCopy,
} from '@/components/status/status-state';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dashboard, login } from '@/routes';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Show({
    variant,
    description,
    preview = false,
    presentation = 'page',
}: {
    variant: StatusVariant;
    description?: string | null;
    preview?: boolean;
    presentation?: 'page' | 'block';
}) {
    const { auth } = usePage<PageProps>().props;
    const title = statusCopy[variant].title;
    const content = (
        <>
            <Head title={title} />
            {preview && (
                <p className="text-muted-foreground pt-4 text-center text-xs">
                    Vista de demostración · No modifica la disponibilidad
                </p>
            )}
            <StatusState
                variant={variant}
                description={description}
                presentation={presentation}
                actions={
                    <Button asChild>
                        <Link href={auth?.user ? dashboard.url() : login.url()}>
                            {auth?.user
                                ? 'Volver al inicio'
                                : 'Ir al inicio de sesión'}
                        </Link>
                    </Button>
                }
            />
        </>
    );
    return auth?.user ? (
        <AppLayout title={title}>{content}</AppLayout>
    ) : (
        <div className="bg-background text-foreground min-h-dvh">
            <header className="flex items-center justify-between border-b px-6 py-4">
                <img
                    src="/logo-ind.png"
                    alt="Instituto Nicaragüense de Deportes"
                    className="h-10 w-auto"
                />
                <ThemeToggle />
            </header>
            <main className="mx-auto max-w-3xl">{content}</main>
        </div>
    );
}
