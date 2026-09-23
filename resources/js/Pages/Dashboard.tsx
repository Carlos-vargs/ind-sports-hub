import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Activity, Database, ShieldCheck, Users } from 'lucide-react';

export default function Dashboard({ userCount }: { userCount: number }) {
    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm">
                            Resumen institucional
                        </p>
                        <h2 className="text-2xl font-semibold">
                            Estado de la plataforma
                        </h2>
                    </div>
                    <Badge variant="secondary" className="w-fit">
                        Fundación técnica
                    </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="rounded-lg">
                        <CardHeader>
                            <CardTitle>Usuarios registrados</CardTitle>
                            <CardAction>
                                <Users className="text-brand-orange size-4" />
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-semibold tabular-nums">
                                {userCount}
                            </p>
                            <CardDescription className="mt-1">
                                Dato persistido en PostgreSQL
                            </CardDescription>
                        </CardContent>
                    </Card>

                    <Card className="rounded-lg">
                        <CardHeader>
                            <CardTitle>Base de datos</CardTitle>
                            <CardAction>
                                <Database className="size-4 text-sky-700 dark:text-sky-400" />
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-semibold">Conectada</p>
                            <CardDescription className="mt-1">
                                PostgreSQL · ind_sports_hub
                            </CardDescription>
                        </CardContent>
                    </Card>

                    <Card className="rounded-lg">
                        <CardHeader>
                            <CardTitle>Acceso</CardTitle>
                            <CardAction>
                                <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
                            </CardAction>
                        </CardHeader>
                        <CardContent>
                            <p className="text-lg font-semibold">Protegido</p>
                            <CardDescription className="mt-1">
                                Sesiones administradas por Laravel
                            </CardDescription>
                        </CardContent>
                    </Card>
                </div>

                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="size-4" />
                            Actividad reciente
                        </CardTitle>
                        <CardDescription>
                            Los movimientos del sistema aparecerán aquí.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-muted/30 flex min-h-48 items-center justify-center rounded-lg border border-dashed p-6 text-center">
                            <div className="max-w-sm">
                                <p className="font-medium">
                                    Aún no hay actividad registrada
                                </p>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    El historial se habilitará con los primeros
                                    módulos de negocio.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
