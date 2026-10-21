import { type SportsCategory } from '@/components/sports/category-select';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import federationRoutes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AthleteForm from './Partials/AthleteForm';

type Federation = { id: number; name: string; acronym: string };

export default function Create({
    federation,
    departments,
    categories,
    documentTypes,
    identificationTypes,
}: {
    federation: Federation;
    departments: { value: string; label: string }[];
    categories: SportsCategory[];
    documentTypes: Record<string, string>;
    identificationTypes: Record<string, string>;
}) {
    return (
        <AppLayout title="Nuevo atleta">
            <Head title={`Nuevo atleta · ${federation.acronym}`} />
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
                    <h2 className="text-2xl font-semibold">Nuevo atleta</h2>
                </div>
                <AthleteForm
                    departments={departments}
                    categories={categories}
                    documentTypes={documentTypes}
                    federation={federation}
                    identificationTypes={identificationTypes}
                />
            </div>
        </AppLayout>
    );
}
