import { Brand } from '@/components/app/brand';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarRail,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import adminUsers from '@/routes/admin/users';
import athletes from '@/routes/athletes';
import budget from '@/routes/budget';
import competitions from '@/routes/competitions';
import federations from '@/routes/federations';
import profile from '@/routes/profile';
import reports from '@/routes/reports';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Building2,
    CalendarDays,
    ChevronRight,
    LayoutDashboard,
    Settings,
    ShieldCheck,
    Users,
} from 'lucide-react';

export function AppSidebar() {
    const page = usePage<PageProps>();
    const canViewFederations = page.props.auth.permissions.viewFederations;
    const ownFederation =
        !page.props.auth.permissions.accessAllFederations &&
        page.props.navigation.federations.length === 1
            ? page.props.navigation.federations[0]
            : undefined;
    const canViewUsers = page.props.auth.permissions.viewUsers;
    const federationPath = page.url.split('?')[0];
    const federationsAreActive = federationPath.startsWith(
        federations.index.url(),
    );

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="h-16 justify-center border-b px-3 group-data-[collapsible=icon]:px-2">
                <Link
                    href={
                        ownFederation
                            ? federations.show.url(ownFederation.id)
                            : dashboard.url()
                    }
                    className="block"
                >
                    <span className="group-data-[collapsible=icon]:hidden">
                        <Brand federationName={ownFederation?.name} />
                    </span>
                    <span className="hidden group-data-[collapsible=icon]:block">
                        <Brand compact />
                    </span>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Principal</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip="Dashboard"
                                    isActive={page.url.startsWith(
                                        dashboard.url(),
                                    )}
                                >
                                    <Link href={dashboard.url()}>
                                        <LayoutDashboard />
                                        <span>Dashboard</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            {canViewFederations && ownFederation ? (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip="Mi federación"
                                        isActive={federationsAreActive}
                                    >
                                        <Link
                                            href={federations.show.url(
                                                ownFederation.id,
                                            )}
                                        >
                                            <Building2 />
                                            <span>Mi federación</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ) : canViewFederations ? (
                                <Collapsible
                                    defaultOpen={federationsAreActive}
                                    className="group/collapsible"
                                >
                                    <SidebarMenuItem>
                                        <SidebarMenuButton
                                            asChild
                                            tooltip="Federaciones"
                                            isActive={federationsAreActive}
                                        >
                                            <Link
                                                href={federations.index.url()}
                                            >
                                                <Building2 />
                                                <span>Federaciones</span>
                                            </Link>
                                        </SidebarMenuButton>
                                        <CollapsibleTrigger asChild>
                                            <SidebarMenuAction
                                                className="transition-transform duration-200 data-[state=open]:rotate-90"
                                                aria-label="Mostrar federaciones"
                                            >
                                                <ChevronRight />
                                            </SidebarMenuAction>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent>
                                            <SidebarMenuSub>
                                                {page.props.navigation.federations.map(
                                                    (federation) => (
                                                        <SidebarMenuSubItem
                                                            key={federation.id}
                                                        >
                                                            <SidebarMenuSubButton
                                                                asChild
                                                                isActive={
                                                                    federationPath ===
                                                                    federations.show.url(
                                                                        federation.id,
                                                                    )
                                                                }
                                                            >
                                                                <Link
                                                                    href={federations.show.url(
                                                                        federation.id,
                                                                    )}
                                                                    title={
                                                                        federation.name
                                                                    }
                                                                >
                                                                    <span>
                                                                        {
                                                                            federation.acronym
                                                                        }
                                                                    </span>
                                                                </Link>
                                                            </SidebarMenuSubButton>
                                                        </SidebarMenuSubItem>
                                                    ),
                                                )}
                                            </SidebarMenuSub>
                                        </CollapsibleContent>
                                    </SidebarMenuItem>
                                </Collapsible>
                            ) : null}
                            {page.props.auth.permissions.viewCompetitions && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip="Calendario y competencias"
                                        isActive={page.url.startsWith(
                                            competitions.index.url(),
                                        )}
                                    >
                                        <Link href={competitions.index.url()}>
                                            <CalendarDays />
                                            <span>
                                                Calendario y competencias
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                            {page.props.auth.permissions.viewAthletes && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip="Atletas"
                                        isActive={page.url.startsWith(
                                            athletes.index.url(),
                                        )}
                                    >
                                        <Link href={athletes.index.url()}>
                                            <Users />
                                            <span>Atletas</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                            {page.props.auth.permissions.viewBudget && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip="Asignaciones presupuestarias"
                                        isActive={page.url.startsWith(
                                            budget.index.url(),
                                        )}
                                    >
                                        <Link href={budget.index.url()}>
                                            <Building2 />
                                            <span>
                                                Asignaciones presupuestarias{' '}
                                                {page.props.budgetUnreadCount >
                                                0
                                                    ? `(${page.props.budgetUnreadCount})`
                                                    : ''}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                            {page.props.auth.permissions.viewReports && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip="Informes anuales"
                                        isActive={
                                            page.url.startsWith(
                                                reports.index.url(),
                                            ) ||
                                            page.url.includes('/annual-report')
                                        }
                                    >
                                        <Link href={reports.index.url()}>
                                            <BarChart3 />
                                            <span>Informes anuales</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t p-0">
                <SidebarGroup>
                    <SidebarGroupLabel>Administración</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {canViewUsers ? (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        asChild
                                        tooltip="Usuarios y permisos"
                                        isActive={page.url.startsWith(
                                            '/admin/',
                                        )}
                                    >
                                        <Link href={adminUsers.index.url()}>
                                            <ShieldCheck />
                                            <span>Usuarios y permisos</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ) : null}
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip="Ajustes de cuenta"
                                    isActive={page.url.startsWith(
                                        profile.edit.url(),
                                    )}
                                >
                                    <Link href={profile.edit.url()}>
                                        <Settings />
                                        <span>Ajustes de cuenta</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
