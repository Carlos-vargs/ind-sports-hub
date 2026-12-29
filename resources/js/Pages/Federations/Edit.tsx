import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import federationRoutes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import FederationForm, {
    type EditableFederation,
} from './Partials/FederationForm';

export default function Edit({
    federation,
    documentTypes,
}: {
    federation: EditableFederation;
    documentTypes: Record<string, string>;
}) {
    return (
        <AppLayout title={`Editar ${federation.acronym}`}>
            <Head title={`Editar ${federation.name}`} />

            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Button variant="ghost" size="sm" asChild>
                    <Link href={federationRoutes.show.url(federation.id)}>
                        <ArrowLeft />
                        {federation.acronym}
                    </Link>
                </Button>

                <div>
                    <p className="text-muted-foreground text-sm">
                        Administración institucional
                    </p>
                    <h2 className="text-2xl font-semibold">
                        Editar federación
                    </h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Actualiza la información general de {federation.name}.
                    </p>
                </div>

                <FederationForm
                    federation={federation}
                    documentTypes={documentTypes}
                />
            </div>
        </AppLayout>
    );
}
