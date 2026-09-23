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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import federationRoutes from '@/routes/federations';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';

export type EditableAthlete = {
    id: number;
    first_name: string;
    last_name: string;
    discipline: string;
    category: string | null;
    status: 'active' | 'inactive';
};

type AthleteFormValues = {
    first_name: string;
    last_name: string;
    discipline: string;
    category: string;
    status: 'active' | 'inactive';
};

export default function AthleteForm({
    federationId,
    athlete,
}: {
    federationId: number;
    athlete?: EditableAthlete;
}) {
    const { data, setData, post, patch, errors, processing } =
        useForm<AthleteFormValues>({
            first_name: athlete?.first_name ?? '',
            last_name: athlete?.last_name ?? '',
            discipline: athlete?.discipline ?? '',
            category: athlete?.category ?? '',
            status: athlete?.status ?? 'active',
        });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();

        if (athlete) {
            patch(
                federationRoutes.athletes.update.url({
                    federation: federationId,
                    athlete: athlete.id,
                }),
            );

            return;
        }

        post(federationRoutes.athletes.store.url(federationId));
    };

    return (
        <Card className="rounded-lg shadow-none">
            <CardHeader className="border-b">
                <CardTitle>Información deportiva</CardTitle>
                <CardDescription>
                    Registra la identificación, disciplina y estado del atleta.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6" onSubmit={submit}>
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="first-name">Nombres</Label>
                            <Input
                                id="first-name"
                                value={data.first_name}
                                onChange={(event) =>
                                    setData('first_name', event.target.value)
                                }
                                autoFocus
                                required
                                aria-invalid={Boolean(errors.first_name)}
                            />
                            <InputError message={errors.first_name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="last-name">Apellidos</Label>
                            <Input
                                id="last-name"
                                value={data.last_name}
                                onChange={(event) =>
                                    setData('last_name', event.target.value)
                                }
                                required
                                aria-invalid={Boolean(errors.last_name)}
                            />
                            <InputError message={errors.last_name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="discipline">Disciplina</Label>
                            <Input
                                id="discipline"
                                value={data.discipline}
                                onChange={(event) =>
                                    setData('discipline', event.target.value)
                                }
                                required
                                aria-invalid={Boolean(errors.discipline)}
                            />
                            <InputError message={errors.discipline} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Categoría</Label>
                            <Input
                                id="category"
                                value={data.category}
                                onChange={(event) =>
                                    setData('category', event.target.value)
                                }
                                aria-invalid={Boolean(errors.category)}
                            />
                            <InputError message={errors.category} />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="status">Estado</Label>
                            <Select
                                value={data.status}
                                onValueChange={(value) =>
                                    setData(
                                        'status',
                                        value as AthleteFormValues['status'],
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="status"
                                    className="w-full"
                                    aria-invalid={Boolean(errors.status)}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">
                                        Activo
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactivo
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError message={errors.status} />
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
                        <Button variant="outline" asChild>
                            <Link
                                href={federationRoutes.show.url(federationId)}
                            >
                                Cancelar
                            </Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <LoaderCircle className="animate-spin" />
                            ) : (
                                <Save />
                            )}
                            {athlete ? 'Guardar cambios' : 'Crear atleta'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
