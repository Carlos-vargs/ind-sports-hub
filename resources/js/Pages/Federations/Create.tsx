import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import federationRoutes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import FederationForm from './Partials/FederationForm';

export default function Create() {
    return (
        <AppLayout title="Nueva federación">
            <Head title="Nueva federación" />

            <div className="mx-auto w-full max-w-5xl space-y-6">
                <Button variant="ghost" size="sm" asChild>
                    <Link href={federationRoutes.index.url()}>
                        <ArrowLeft />
                        Federaciones
                    </Link>
                </Button>

                <div>
                    <p className="text-muted-foreground text-sm">
                        Administración institucional
                    </p>
                    <h2 className="text-2xl font-semibold">Nueva federación</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Registra la información general de la organización.
                    </p>
                </div>

                <FederationForm />
            </div>
        </AppLayout>
    );
}
