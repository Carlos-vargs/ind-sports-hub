import InputError from '@/Components/InputError';
import { update as updatePassword } from '@/actions/App/Http/Controllers/Auth/PasswordController';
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
import { useForm } from '@inertiajs/react';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';

export default function UpdatePasswordForm() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        put(updatePassword.url(), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (formErrors) => {
                if (formErrors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (formErrors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <Card className="h-full rounded-lg">
            <CardHeader>
                <CardTitle>Cambiar contraseña</CardTitle>
                <CardDescription>
                    Confirma tu contraseña actual antes de establecer una nueva.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form noValidate onSubmit={submit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="current_password">
                            Contraseña actual
                        </Label>
                        <Input
                            id="current_password"
                            ref={currentPasswordInput}
                            value={data.current_password}
                            onChange={(event) =>
                                setData('current_password', event.target.value)
                            }
                            type="password"
                            autoComplete="current-password"
                            aria-invalid={Boolean(errors.current_password)}
                        />
                        <InputError message={errors.current_password} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Nueva contraseña</Label>
                        <Input
                            id="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
                            type="password"
                            autoComplete="new-password"
                            aria-invalid={Boolean(errors.password)}
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password_confirmation">
                            Confirmar contraseña
                        </Label>
                        <Input
                            id="password_confirmation"
                            value={data.password_confirmation}
                            onChange={(event) =>
                                setData(
                                    'password_confirmation',
                                    event.target.value,
                                )
                            }
                            type="password"
                            autoComplete="new-password"
                            aria-invalid={Boolean(errors.password_confirmation)}
                        />
                        <InputError message={errors.password_confirmation} />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                        {recentlySuccessful ? (
                            <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
                                <CircleCheck className="size-4" />
                                Contraseña actualizada
                            </span>
                        ) : null}
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <LoaderCircle className="animate-spin" />
                            ) : null}
                            Actualizar contraseña
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
