import { ThemeToggle } from '@/components/theme-toggle';
import { PropsWithChildren } from 'react';

export default function AuthLayout({ children }: PropsWithChildren) {
    return (
        <main className="bg-background flex min-h-svh overflow-hidden">
            <section className="bg-brand-charcoal border-brand-orange relative hidden w-lg overflow-hidden border-r-4 text-white lg:flex">
                <div className="bg-brand-orange absolute top-0 left-0 h-2 w-28" />
                <div className="bg-brand-orange absolute right-0 bottom-0 h-24 w-2" />

                <div className="relative flex w-full flex-col justify-between p-14">
                    <div className="flex h-24 w-48 items-center rounded-md p-2">
                        <img
                            src="/logo-ind.png"
                            alt="Instituto Nicaragüense de Deportes"
                            className="size-full object-contain"
                        />
                    </div>
                    <div className="border-brand-orange max-w-sm border-l-2 pl-6">
                        <p className="text-3xl leading-tight font-semibold">
                            Gestión deportiva con identidad institucional
                        </p>
                        <p className="mt-4 text-sm leading-6 text-white/65">
                            Información, atletas y federaciones en un solo
                            sistema del Instituto Nicaragüense de Deportes.
                        </p>
                    </div>
                    <p className="text-xs font-medium tracking-wide text-white/50 uppercase">
                        Instituto Nicaragüense de Deportes
                    </p>
                </div>
            </section>

            <section className="relative flex min-h-svh flex-1 items-center justify-center p-8 md:p-12">
                <div className="absolute top-5 right-5">
                    <ThemeToggle />
                </div>
                {children}
            </section>
        </main>
    );
}
