import { destroy as logout } from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import { AppSidebar } from '@/components/app/app-sidebar';
import { DateLimitsProvider } from '@/components/date-limits';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import profile from '@/routes/profile';
import { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Settings } from 'lucide-react';
import { PropsWithChildren } from 'react';

export default function AppLayout({
    title,
    children,
}: PropsWithChildren<{ title: string }>) {
    const {
        auth: { user },
        dateLimits,
    } = usePage<PageProps>().props;
    const initials = user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <DateLimitsProvider value={dateLimits}>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="min-w-0">
                    <header className="bg-background flex h-16 shrink-0 items-center justify-between border-b px-4 sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                            <SidebarTrigger />
                            <Separator orientation="vertical" className="h-5" />
                            <h1 className="truncate text-sm font-semibold sm:text-base">
                                {title}
                            </h1>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <ThemeToggle />
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="ring-ring hover:bg-muted flex size-9 items-center justify-center rounded-lg transition outline-none focus-visible:ring-2"
                                        aria-label="Abrir menú de usuario"
                                    >
                                        <Avatar className="size-8">
                                            <AvatarFallback>
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-56"
                                >
                                    <DropdownMenuLabel>
                                        <span className="block truncate">
                                            {user.name}
                                        </span>
                                        <span className="text-muted-foreground block truncate text-xs font-normal">
                                            {user.email}
                                        </span>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href={profile.edit.url()}>
                                            <Settings />
                                            Ajustes de cuenta
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        variant="destructive"
                                        onSelect={() =>
                                            router.post(logout.url())
                                        }
                                    >
                                        <LogOut />
                                        Cerrar sesión
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    <main className="bg-muted/30 flex-1 p-4 sm:p-6">
                        {children}
                    </main>
                </SidebarInset>
            </SidebarProvider>
        </DateLimitsProvider>
    );
}
