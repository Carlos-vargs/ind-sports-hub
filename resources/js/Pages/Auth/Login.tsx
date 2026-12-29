import { store as login } from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import { create as passwordRequest } from '@/actions/App/Http/Controllers/Auth/PasswordResetLinkController';
import { Brand } from '@/components/app/brand';
import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { CircleCheck, Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        // Only the static demo build defines these.
        email: import.meta.env.VITE_DEMO_EMAIL ?? '',
        password: import.meta.env.VITE_DEMO_PASSWORD ?? '',
        remember: false,
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        post(login.url(), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout>
            <Head title="Iniciar sesión" />

            <div className="flex w-full max-w-md flex-col items-center gap-6">
                <Brand />

                <div className="flex flex-col gap-1 text-center">
                    <h1 className="text-foreground text-2xl font-medium">
                        Bienvenido al Sistema Deportivo IND
                    </h1>
                    <p className="text-muted-foreground text-sm font-normal">
                        Inicia sesión para continuar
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

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="password"
                                className="text-muted-foreground text-sm font-normal"
                            >
                                Contraseña*
                            </Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    placeholder="Ingresa tu contraseña"
                                    autoComplete="current-password"
                                    required
                                    className="pr-10"
                                    aria-invalid={Boolean(errors.password)}
                                    onChange={(event) =>
                                        setData('password', event.target.value)
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-muted-foreground absolute top-1/2 right-0.5 -translate-y-1/2"
                                    aria-label={
                                        showPassword
                                            ? 'Ocultar contraseña'
                                            : 'Mostrar contraseña'
                                    }
                                    aria-controls="password"
                                    onClick={() =>
                                        setShowPassword((visible) => !visible)
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff aria-hidden="true" />
                                    ) : (
                                        <Eye aria-hidden="true" />
                                    )}
                                </Button>
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) =>
                                        setData('remember', checked === true)
                                    }
                                />
                                <Label
                                    htmlFor="remember"
                                    className="text-muted-foreground cursor-pointer font-normal"
                                >
                                    Recordar este dispositivo
                                </Label>
                            </div>

                            {canResetPassword && (
                                <Link
                                    href={passwordRequest.url()}
                                    className="font-medium underline-offset-4 transition-all hover:underline"
                                >
                                    ¿Olvidaste tu contraseña?
                                </Link>
                            )}
                        </div>
                    </div>

                    <Button
                        type="submit"
                        size="lg"
                        className="w-full rounded-lg"
                        disabled={processing}
                    >
                        {processing && (
                            <LoaderCircle className="animate-spin" />
                        )}
                        Iniciar sesión
                    </Button>
                </form>
            </div>
        </AuthLayout>
    );
}
