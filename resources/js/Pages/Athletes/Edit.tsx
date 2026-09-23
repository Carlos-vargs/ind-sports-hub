import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import federationRoutes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import AthleteForm, { type EditableAthlete } from './Partials/AthleteForm';

type Federation = { id: number; name: string; acronym: string };

export default function Edit({
    federation,
    athlete,
}: {
    federation: Federation;
    athlete: EditableAthlete;
}) {
    const athleteName = `${athlete.first_name} ${athlete.last_name}`;

    return (
        <AppLayout title={`Editar ${athleteName}`}>
            <Head title={`Editar ${athleteName}`} />
            <div className="mx-auto w-full max-w-5xl space-y-6">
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
                <AthleteForm federationId={federation.id} athlete={athlete} />
            </div>
        </AppLayout>
    );
}
