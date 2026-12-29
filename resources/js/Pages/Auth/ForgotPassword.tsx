import { store as sendPasswordResetLink } from '@/actions/App/Http/Controllers/Auth/PasswordResetLinkController';
import { Brand } from '@/components/app/brand';
import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';
import { Head, Link, useForm } from '@inertiajs/react';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        post(sendPasswordResetLink.url());
    };

    return (
        <AuthLayout>
            <Head title="Recuperar contraseña" />

            <div className="flex w-full max-w-md flex-col items-center gap-6">
                <Brand compact />

                <div className="flex flex-col gap-1 text-center">
                    <h1 className="text-foreground text-2xl font-medium">
                        ¿Olvidaste tu contraseña?
                    </h1>
                    <p className="text-muted-foreground text-sm font-normal">
                        Ingresa el correo asociado a tu cuenta y te enviaremos
                        un enlace para restablecerla.
                    </p>
                </div>

                {status && (
                    <div className="flex w-full items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        <CircleCheck className="mt-0.5 size-4 shrink-0" />
                        <span>{status}</span>
                    </div>
                )}

                <form noValidate onSubmit={submit} className="w-full space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="email"
                                className="text-muted-foreground text-sm font-normal"
                            >
                                Correo electrónico*
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                placeholder="correo@ind.gob.ni"
                                autoComplete="username"
                                autoFocus
                                required
                                aria-invalid={Boolean(errors.email)}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                            />
                            <InputError message={errors.email} />
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <Button
                            type="submit"
                            className="rounded-lg"
                            disabled={processing}
                        >
                            {processing && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Recuperar contraseña
                        </Button>

                        <Button
                            variant="outline"
                            className="w-full rounded-lg"
                            asChild
                        >
                            <Link href={login.url()}>Volver al login</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AuthLayout>
    );
}
