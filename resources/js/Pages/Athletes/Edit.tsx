import { type SportsCategory } from '@/components/sports/category-select';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import federationRoutes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AthleteForm, { type EditableAthlete } from './Partials/AthleteForm';
import { type TransferFederation } from './Partials/AthleteTransferDialog';

type Federation = { id: number; name: string; acronym: string };

export default function Edit({
    federation,
    departments,
    categories,
    documentTypes,
    identificationTypes,
    athlete,
    transferFederations,
}: {
    federation: Federation;
    athlete: EditableAthlete;
    transferFederations: TransferFederation[];
    departments: { value: string; label: string }[];
    categories: SportsCategory[];
    documentTypes: Record<string, string>;
    identificationTypes: Record<string, string>;
}) {
    const athleteName = `${athlete.first_name} ${athlete.last_name}`;

    return (
        <AppLayout title={`Editar ${athleteName}`}>
            <Head title={`Editar ${athleteName}`} />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Button variant="ghost" size="sm" asChild>
                    <Link href={federationRoutes.show.url(federation.id)}>
                        <ArrowLeft />
                        {federation.acronym}
                    </Link>
                </Button>
                <div>
                    <p className="text-muted-foreground text-sm">
                        {federation.name}
                    </p>
                    <h2 className="text-2xl font-semibold">Editar atleta</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        {athleteName}
                    </p>
                </div>
                <AthleteForm
                    departments={departments}
                    categories={categories}
                    documentTypes={documentTypes}
                    federation={federation}
                    identificationTypes={identificationTypes}
                    athlete={athlete}
                    transferFederations={transferFederations}
                />
            </div>
        </AppLayout>
    );
}
