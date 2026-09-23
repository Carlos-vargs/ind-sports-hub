import InputError from '@/Components/InputError';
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
import { Textarea } from '@/components/ui/textarea';
import federationRoutes from '@/routes/federations';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';

export type FederationFormValues = {
    name: string;
    acronym: string;
    headquarters: string;
    description: string;
};

export type EditableFederation = FederationFormValues & {
    id: number;
};

export default function FederationForm({
    federation,
}: {
    federation?: EditableFederation;
}) {
    const isEditing = Boolean(federation);
    const { data, setData, post, patch, errors, processing } =
        useForm<FederationFormValues>({
            name: federation?.name ?? '',
            acronym: federation?.acronym ?? '',
            headquarters: federation?.headquarters ?? '',
            description: federation?.description ?? '',
        });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        if (federation) {
            patch(federationRoutes.update.url(federation.id));

            return;
        }

        post(federationRoutes.store.url());
    };

    const cancelUrl = federation
        ? federationRoutes.show.url(federation.id)
        : federationRoutes.index.url();

    return (
        <Card className="rounded-lg shadow-none">
            <CardHeader className="border-b">
                <CardTitle>Información básica</CardTitle>
                <CardDescription>
                    Estos datos identificarán a la federación dentro del
                    sistema.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre oficial</Label>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(event) =>
                                    setData('name', event.target.value)
                                }
                                placeholder="Federación Nicaragüense de..."
                                autoFocus
                                required
                                aria-invalid={Boolean(errors.name)}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="acronym">Siglas</Label>
                            <Input
                                id="acronym"
                                value={data.acronym}
                                onChange={(event) =>
                                    setData(
                                        'acronym',
                                        event.target.value.toUpperCase(),
                                    )
                                }
                                placeholder="FNDE"
                                maxLength={20}
                                required
                                aria-invalid={Boolean(errors.acronym)}
                            />
                            <InputError message={errors.acronym} />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="headquarters">Sede</Label>
                            <Input
                                id="headquarters"
                                value={data.headquarters}
                                onChange={(event) =>
                                    setData('headquarters', event.target.value)
                                }
                                placeholder="Managua"
                                required
                                aria-invalid={Boolean(errors.headquarters)}
                            />
                            <InputError message={errors.headquarters} />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="description">Descripción</Label>
                            <Textarea
                                id="description"
                                value={data.description}
                                onChange={(event) =>
                                    setData('description', event.target.value)
                                }
                                placeholder="Describe el propósito y alcance de la federación."
                                rows={5}
                                maxLength={2000}
                                required
                                aria-invalid={Boolean(errors.description)}
                            />
                            <InputError message={errors.description} />
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
                        <Button variant="outline" asChild>
                            <Link href={cancelUrl}>Cancelar</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <LoaderCircle className="animate-spin" />
                            ) : (
                                <Save />
                            )}
                            {isEditing ? 'Guardar cambios' : 'Crear federación'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
