import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Bell, CircleUserRound } from 'lucide-react';
import NotificationPreferencesForm from './Partials/NotificationPreferencesForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export type DepartmentOption = {
    value: string;
    label: string;
};

export type FederationOption = {
    id: number;
    name: string;
    acronym: string;
};

type SettingsPageProps = PageProps<{
    mustVerifyEmail: boolean;
    status?: string;
    departments: DepartmentOption[];
    currentRole: string | null;
    canManageRoles: boolean;
    availableRoles: string[];
    canAssignFederations: boolean;
    availableFederations: FederationOption[];
    assignedFederationIds: number[];
}>;

export default function Edit({
    mustVerifyEmail,
    status,
    departments,
    currentRole,
    canManageRoles,
    availableRoles,
    canAssignFederations,
    availableFederations,
    assignedFederationIds,
}: SettingsPageProps) {
    const user = usePage<PageProps>().props.auth.user;
    const initials = user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <AppLayout title="Ajustes de cuenta">
            <Head title="Ajustes de cuenta" />

            <div className="mx-auto w-full max-w-6xl space-y-6">
                <div>
                    <p className="text-muted-foreground text-sm">
                        Preferencias personales
                    </p>
                    <h2 className="text-2xl font-semibold">
                        Ajustes de cuenta
                    </h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Administra tus datos de acceso y las notificaciones que
                        deseas recibir.
                    </p>
                </div>

                <Tabs defaultValue="account" className="gap-0">
                    <Card className="gap-0 rounded-lg py-0">
                        <TabsList
                            variant="line"
                            className="h-auto min-h-12 w-full justify-start gap-0 rounded-none border-b-0 p-0"
                        >
                            <TabsTrigger
                                value="account"
                                className="h-12 flex-none rounded-none px-5"
                            >
                                <CircleUserRound />
                                Cuenta
                            </TabsTrigger>
                            <TabsTrigger
                                value="notifications"
                                className="h-12 flex-none rounded-none border-l px-5"
                            >
                                <Bell />
                                Notificaciones
                            </TabsTrigger>
                        </TabsList>
                    </Card>

                    <TabsContent value="account" className="mt-6 space-y-6">
                        <div className="grid gap-6 lg:grid-cols-2">
                            <Card className="h-full rounded-lg">
                                <CardHeader>
                                    <CardTitle>Perfil</CardTitle>
                                    <CardDescription>
                                        Información visual asociada a tu cuenta.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex min-h-64 flex-col items-center justify-center text-center">
                                    <Avatar className="size-28 text-2xl">
                                        <AvatarFallback>
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <h3 className="mt-5 font-medium">
                                        {user.name}
                                    </h3>
                                    <p className="text-muted-foreground mt-1 max-w-64 text-sm">
                                        Tu imagen de perfil se genera con las
                                        iniciales de tu nombre.
                                    </p>
                                </CardContent>
                            </Card>

                            <UpdatePasswordForm />
                        </div>

                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            departments={departments}
                            currentRole={currentRole}
                            canManageRoles={canManageRoles}
                            availableRoles={availableRoles}
                            canAssignFederations={canAssignFederations}
                            availableFederations={availableFederations}
                            assignedFederationIds={assignedFederationIds}
                        />
                    </TabsContent>

                    <TabsContent value="notifications" className="mt-6">
                        <NotificationPreferencesForm />
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
