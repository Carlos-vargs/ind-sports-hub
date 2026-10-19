import AthletePoints, {
    type AthletePointsData,
} from '@/components/sports/athlete-points';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import { fieldLabel } from '@/lib/field-label';
import competitions from '@/routes/competitions';
import federations from '@/routes/federations';
import { PageProps } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Camera,
    Ellipsis,
    FileChartColumn,
    Landmark,
    Layers3,
    LoaderCircle,
    MapPin,
    Pencil,
    Search,
    Share2,
    Trophy,
    Upload,
    UserPlus,
    UserRound,
    Users,
} from 'lucide-react';
import {
    type ChangeEvent,
    ComponentProps,
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import Catalogs, { CatalogProps } from './Catalogs';
import Teams from './Teams';

type SocialLinks = Partial<
    Record<'facebook' | 'instagram' | 'youtube' | 'website', string>
>;

type Federation = {
    id: number;
    name: string;
    acronym: string;
    headquarters: string;
    description: string;
    social_links: SocialLinks;
    logo_url: string | null;
    cover_image_url: string | null;
    active_athletes_count: number;
    activities_count: number;
};

type Athlete = AthletePointsData & {
    id: number;
    first_name: string;
    last_name: string;
    name: string;
    discipline: string;
    category: string | null;
    status: 'active' | 'inactive';
    profile_image_url: string | null;
};

type AthletesPage = {
    data: Athlete[];
    next_page_url: string | null;
    total: number;
};

type AthleteFilters = {
    disciplines: string[];
    categories: string[];
};

const socialNetworks: Array<{
    key: keyof SocialLinks;
    label: string;
    icon: string;
}> = [
    { key: 'facebook', label: 'Facebook', icon: 'mdi:facebook' },
    { key: 'instagram', label: 'Instagram', icon: 'mdi:instagram' },
    { key: 'youtube', label: 'YouTube', icon: 'mdi:youtube' },
    { key: 'website', label: 'Sitio web', icon: 'mdi:web' },
];

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

export default function Show({
    federation,
    athletesPage,
    athleteFilters,
    canUpdateFederation,
    canCreateAthlete,
    canUpdateAthlete,
    canViewAthlete,
    canViewCompetitions,
    canViewAnnualReport,
    canManageBankAccounts,
    activeTab,
    teamPanel,
    catalogPanel,
}: {
    federation: Federation;
    activeTab: 'athletes' | 'teams' | 'catalogs';
    teamPanel: Omit<ComponentProps<typeof Teams>, 'federation'> | null;
    catalogPanel: CatalogProps | null;
    athletesPage: AthletesPage;
    athleteFilters: AthleteFilters;
    canUpdateFederation: boolean;
    canCreateAthlete: boolean;
    canUpdateAthlete: boolean;
    canViewAthlete: boolean;
    canViewCompetitions: boolean;
    canViewAnnualReport: boolean;
    canManageBankAccounts: boolean;
}) {
    const { auth, navigation } = usePage<PageProps>().props;
    const canBrowseFederations =
        auth.permissions.accessAllFederations ||
        navigation.federations.length !== 1;
    const socialFormId = useId();
    const [athletes, setAthletes] = useState(athletesPage.data);
    const [nextPageUrl, setNextPageUrl] = useState(athletesPage.next_page_url);
    const [athleteTotal, setAthleteTotal] = useState(athletesPage.total);
    useEffect(() => {
        if (activeTab === 'athletes') {
            setAthletes(athletesPage.data);
            setNextPageUrl(athletesPage.next_page_url);
            setAthleteTotal(athletesPage.total);
        }
    }, [activeTab, athletesPage]);
    const [search, setSearch] = useState('');
    const [discipline, setDiscipline] = useState('all');
    const [category, setCategory] = useState('all');
    const [filtering, setFiltering] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [socialDialogOpen, setSocialDialogOpen] = useState(false);
    const loaderRef = useRef<HTMLDivElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);
    const filterRequestVersionRef = useRef(0);
    const initialFilterRenderRef = useRef(true);
    const socialForm = useForm<{ social_links: Record<string, string> }>({
        social_links: {
            facebook: federation.social_links.facebook ?? '',
            instagram: federation.social_links.instagram ?? '',
            youtube: federation.social_links.youtube ?? '',
            website: federation.social_links.website ?? '',
        },
    });

    const loadMore = useCallback(async () => {
        if (!nextPageUrl || loadingMore || filtering) {
            return;
        }

        const requestVersion = filterRequestVersionRef.current;
        setLoadingMore(true);
        setLoadError(null);

        try {
            const response = await fetch(nextPageUrl, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });

            if (!response.ok) {
                throw new Error('No se pudieron cargar más atletas.');
            }

            const page = (await response.json()) as AthletesPage;

            if (requestVersion !== filterRequestVersionRef.current) {
                return;
            }

            setAthletes((current) => [...current, ...page.data]);
            setNextPageUrl(page.next_page_url);
        } catch {
            if (requestVersion === filterRequestVersionRef.current) {
                setLoadError('No pudimos cargar más atletas.');
            }
        } finally {
            if (requestVersion === filterRequestVersionRef.current) {
                setLoadingMore(false);
            }
        }
    }, [filtering, loadingMore, nextPageUrl]);

    useEffect(() => {
        if (activeTab !== 'athletes') return;
        if (initialFilterRenderRef.current) {
            initialFilterRenderRef.current = false;

            return;
        }

        const requestVersion = ++filterRequestVersionRef.current;
        const controller = new AbortController();
        setNextPageUrl(null);
        setLoadingMore(false);
        setFiltering(true);
        setLoadError(null);

        const timeout = window.setTimeout(async () => {
            try {
                const response = await fetch(
                    federations.athletes.index.url(federation.id, {
                        query: {
                            search: search.trim() || undefined,
                            discipline:
                                discipline === 'all' ? undefined : discipline,
                            category: category === 'all' ? undefined : category,
                        },
                    }),
                    {
                        headers: { Accept: 'application/json' },
                        credentials: 'same-origin',
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error('No se pudieron filtrar los atletas.');
                }

                const page = (await response.json()) as AthletesPage;

                if (requestVersion !== filterRequestVersionRef.current) {
                    return;
                }

                setAthletes(page.data);
                setAthleteTotal(page.total);
                setNextPageUrl(page.next_page_url);
            } catch (error) {
                if (
                    !(
                        error instanceof DOMException &&
                        error.name === 'AbortError'
                    ) &&
                    requestVersion === filterRequestVersionRef.current
                ) {
                    setLoadError('No pudimos aplicar los filtros.');
                }
            } finally {
                if (requestVersion === filterRequestVersionRef.current) {
                    setFiltering(false);
                }
            }
        }, 300);

        return () => {
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [activeTab, category, discipline, federation.id, search]);

    useEffect(() => {
        const loader = loaderRef.current;

        if (!loader || !nextPageUrl) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    void loadMore();
                }
            },
            { rootMargin: '240px' },
        );

        observer.observe(loader);

        return () => observer.disconnect();
    }, [loadMore, nextPageUrl]);

    const uploadMedia = (
        field: 'logo_image' | 'cover_image',
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];
        const input = event.currentTarget;

        if (!file) {
            return;
        }

        router.post(
            federations.media.update.url(federation.id),
            { _method: 'patch', [field]: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => {
                    setUploadError(null);
                    setUploading(true);
                },
                onError: (errors) =>
                    setUploadError(
                        String(
                            errors.logo_image ??
                                errors.cover_image ??
                                'No pudimos guardar la imagen.',
                        ),
                    ),
                onFinish: () => {
                    setUploading(false);
                    input.value = '';
                },
            },
        );
    };

    return (
        <AppLayout title={federation.name}>
            <Head title={federation.name} />

            <div className="mx-auto w-full max-w-7xl space-y-6">
                {canBrowseFederations && (
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={federations.index.url()}>
                            <ArrowLeft />
                            Federaciones
                        </Link>
                    </Button>
                )}

                <Card className="gap-0 overflow-hidden rounded-lg py-0">
                    <div className="bg-brand-charcoal relative h-44 overflow-hidden sm:h-60">
                        {federation.cover_image_url ? (
                            <img
                                src={federation.cover_image_url}
                                alt={`Portada de ${federation.name}`}
                                className="size-full object-cover"
                            />
                        ) : (
                            <div className="bg-brand-charcoal text-brand-orange/35 flex size-full items-center justify-center">
                                <Trophy className="size-28 sm:size-36" />
                            </div>
                        )}

                        {canUpdateFederation ? (
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                className="absolute top-4 right-4"
                                onClick={() => coverInputRef.current?.click()}
                                disabled={uploading}
                                aria-label="Cambiar imagen de portada"
                            >
                                {uploading ? (
                                    <LoaderCircle className="animate-spin" />
                                ) : (
                                    <Camera />
                                )}
                            </Button>
                        ) : null}
                    </div>

                    <div className="relative px-5 pb-6 sm:px-8">
                        <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:text-left">
                            <div className="relative -mt-12 shrink-0">
                                <Avatar className="border-background bg-background size-24 border-4 sm:size-28">
                                    {federation.logo_url ? (
                                        <AvatarImage
                                            src={federation.logo_url}
                                            alt={`Logotipo de ${federation.name}`}
                                        />
                                    ) : null}
                                    <AvatarFallback className="bg-secondary text-brand-charcoal dark:text-brand-orange text-lg font-semibold">
                                        {federation.acronym.slice(0, 4)}
                                    </AvatarFallback>
                                </Avatar>
                                {canUpdateFederation ? (
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        className="absolute right-0 bottom-0 rounded-full"
                                        onClick={() =>
                                            logoInputRef.current?.click()
                                        }
                                        disabled={uploading}
                                        aria-label="Cambiar logotipo"
                                    >
                                        <Upload />
                                    </Button>
                                ) : null}
                            </div>

                            <div className="mt-4 min-w-0 sm:mt-0 sm:ml-5 sm:pb-1">
                                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                                    <h2 className="text-xl font-semibold sm:text-2xl">
                                        {federation.name}
                                    </h2>
                                    <Badge variant="secondary">
                                        {federation.acronym}
                                    </Badge>
                                </div>
                                <p className="text-muted-foreground mt-1 flex items-center justify-center gap-1.5 text-sm sm:justify-start">
                                    <MapPin className="size-4" />
                                    {federation.headquarters}
                                </p>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-0 sm:ml-auto sm:justify-end sm:pb-1">
                                {socialNetworks.map((network) => {
                                    const url =
                                        federation.social_links[network.key];

                                    if (!url) {
                                        return null;
                                    }

                                    return (
                                        <Tooltip key={network.key}>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    asChild
                                                >
                                                    <a
                                                        href={url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        aria-label={
                                                            network.label
                                                        }
                                                    >
                                                        <Icon
                                                            icon={network.icon}
                                                            className="size-4"
                                                        />
                                                    </a>
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                {network.label}
                                            </TooltipContent>
                                        </Tooltip>
                                    );
                                })}
                                {(canViewAnnualReport ||
                                    canViewCompetitions ||
                                    canManageBankAccounts ||
                                    canUpdateFederation) && (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                aria-label="Opciones de la federación"
                                            >
                                                <Ellipsis />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-64"
                                        >
                                            {canViewAnnualReport && (
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={federations.annualReport.url(
                                                            federation.id,
                                                        )}
                                                    >
                                                        <FileChartColumn />
                                                        Informe anual e
                                                        historial
                                                    </Link>
                                                </DropdownMenuItem>
                                            )}
                                            {canViewCompetitions && (
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={competitions.index.url(
                                                            {
                                                                query: {
                                                                    federation_id:
                                                                        federation.id,
                                                                },
                                                            },
                                                        )}
                                                    >
                                                        <CalendarDays />
                                                        Calendario de la
                                                        federación
                                                    </Link>
                                                </DropdownMenuItem>
                                            )}
                                            {canManageBankAccounts && (
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={federations.bankAccounts.edit.url(
                                                            federation.id,
                                                        )}
                                                    >
                                                        <Landmark />
                                                        Bancos y cuentas
                                                    </Link>
                                                </DropdownMenuItem>
                                            )}
                                            {canUpdateFederation && (
                                                <>
                                                    <DropdownMenuItem asChild>
                                                        <Link
                                                            href={federations.edit.url(
                                                                federation.id,
                                                            )}
                                                        >
                                                            <Pencil />
                                                            Editar federación
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            setSocialDialogOpen(
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        <Share2 />
                                                        Editar redes sociales
                                                    </DropdownMenuItem>
                                                </>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                )}
                                {canUpdateFederation ? (
                                    <Modal
                                        open={socialDialogOpen}
                                        title="Redes sociales"
                                        description="Guarda los enlaces oficiales del perfil de la federación."
                                        onClose={() => {
                                            if (!socialForm.processing)
                                                setSocialDialogOpen(false);
                                        }}
                                    >
                                        <form
                                            id={socialFormId}
                                            noValidate
                                            className="space-y-4"
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                socialForm.patch(
                                                    federations.profile.update.url(
                                                        federation.id,
                                                    ),
                                                    {
                                                        preserveScroll: true,
                                                        onSuccess: () =>
                                                            setSocialDialogOpen(
                                                                false,
                                                            ),
                                                    },
                                                );
                                            }}
                                        >
                                            {socialNetworks.map((network) => (
                                                <div
                                                    key={network.key}
                                                    className="space-y-2"
                                                >
                                                    <Label
                                                        htmlFor={`social-${network.key}`}
                                                    >
                                                        {fieldLabel(
                                                            network.label,
                                                            true,
                                                        )}
                                                    </Label>
                                                    <Input
                                                        id={`social-${network.key}`}
                                                        type="url"
                                                        value={
                                                            socialForm.data
                                                                .social_links[
                                                                network.key
                                                            ] ?? ''
                                                        }
                                                        placeholder="https://"
                                                        onChange={(event) =>
                                                            socialForm.setData(
                                                                'social_links',
                                                                {
                                                                    ...socialForm
                                                                        .data
                                                                        .social_links,
                                                                    [network.key]:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            )
                                                        }
                                                    />
                                                </div>
                                            ))}
                                            {Object.values(
                                                socialForm.errors,
                                            )[0] ? (
                                                <p
                                                    className="text-destructive text-sm"
                                                    role="alert"
                                                >
                                                    {
                                                        Object.values(
                                                            socialForm.errors,
                                                        )[0]
                                                    }
                                                </p>
                                            ) : null}
                                            <ModalActions>
                                                <Button
                                                    form={socialFormId}
                                                    type="submit"
                                                    disabled={
                                                        socialForm.processing
                                                    }
                                                >
                                                    {socialForm.processing ? (
                                                        <LoaderCircle className="animate-spin" />
                                                    ) : null}
                                                    Guardar enlaces
                                                </Button>
                                            </ModalActions>
                                        </form>
                                    </Modal>
                                ) : null}
                            </div>
                        </div>

                        <p className="text-muted-foreground mx-auto mt-5 max-w-3xl text-center text-sm leading-6 sm:mx-0 sm:text-left">
                            {federation.description}
                        </p>
                        {uploadError ? (
                            <p
                                className="text-destructive mt-3 text-center text-sm sm:text-left"
                                role="alert"
                            >
                                {uploadError}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-2 border-t px-4">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
                            <div className="flex items-center gap-2 whitespace-nowrap">
                                <UserRound
                                    className="text-muted-foreground size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <p className="text-sm font-semibold tabular-nums">
                                    {formatCount(
                                        federation.active_athletes_count,
                                    )}
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    Atletas activos
                                </p>
                            </div>
                            <div className="flex items-center gap-2 whitespace-nowrap">
                                <CalendarDays
                                    className="text-muted-foreground size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <p className="text-sm font-semibold tabular-nums">
                                    {formatCount(federation.activities_count)}
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    Actividades
                                </p>
                            </div>
                        </div>
                        <div
                            role="tablist"
                            onKeyDown={(event) => {
                                if (
                                    ![
                                        'ArrowLeft',
                                        'ArrowRight',
                                        'Home',
                                        'End',
                                    ].includes(event.key)
                                )
                                    return;
                                const tabs = Array.from(
                                    event.currentTarget.querySelectorAll<HTMLButtonElement>(
                                        '[role="tab"]',
                                    ),
                                );
                                const current = tabs.indexOf(
                                    document.activeElement as HTMLButtonElement,
                                );
                                const next =
                                    event.key === 'Home'
                                        ? 0
                                        : event.key === 'End'
                                          ? tabs.length - 1
                                          : (current +
                                                (event.key === 'ArrowRight'
                                                    ? 1
                                                    : -1) +
                                                tabs.length) %
                                            tabs.length;
                                event.preventDefault();
                                tabs[next]?.focus();
                                tabs[next]?.click();
                            }}
                            aria-label="Secciones de la federación"
                            className="grid max-w-full grid-cols-3 px-0 sm:flex sm:flex-wrap sm:justify-end sm:gap-1 sm:px-4"
                        >
                            {(
                                [
                                    ['athletes', 'Atletas', UserRound],
                                    ['teams', 'Selecciones', Users],
                                    ['catalogs', 'Catálogos', Layers3],
                                ] as const
                            )
                                .filter(
                                    ([tab]) =>
                                        tab !== 'athletes' || canViewAthlete,
                                )
                                .map(([tab, label, TabIcon]) => (
                                    <Button
                                        key={tab}
                                        type="button"
                                        role="tab"
                                        aria-selected={activeTab === tab}
                                        aria-controls={`federation-panel-${tab}`}
                                        id={`federation-tab-${tab}`}
                                        variant="ghost"
                                        className={`h-12 min-w-0 gap-1 rounded-none border-0 border-b-2 px-1 text-sm sm:gap-1.5 sm:px-2.5 ${activeTab === tab ? 'border-b-primary' : 'border-b-transparent'}`}
                                        onClick={() =>
                                            router.get(
                                                federations.show.url(
                                                    federation.id,
                                                ),
                                                { tab },
                                                {
                                                    preserveState: true,
                                                    preserveScroll: true,
                                                },
                                            )
                                        }
                                    >
                                        <TabIcon
                                            aria-hidden="true"
                                            className="size-4 sm:size-4"
                                        />
                                        {label}
                                    </Button>
                                ))}
                        </div>
                    </div>
                </Card>

                {activeTab === 'athletes' && canViewAthlete && (
                    <section
                        role="tabpanel"
                        id="federation-panel-athletes"
                        aria-labelledby="federation-tab-athletes"
                    >
                        {canCreateAthlete ? (
                            <div className="mb-3 flex justify-end">
                                <Button type="button" size="sm" asChild>
                                    <Link
                                        href={federations.athletes.create.url(
                                            federation.id,
                                        )}
                                    >
                                        <UserPlus />
                                        Nuevo atleta
                                    </Link>
                                </Button>
                            </div>
                        ) : null}

                        <div className="mb-4 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                            <div className="flex items-center gap-2">
                                <h3
                                    id="active-athletes-heading"
                                    className="text-xl font-semibold"
                                >
                                    Atletas activos
                                </h3>
                                <Badge
                                    variant="secondary"
                                    className="tabular-nums"
                                >
                                    {athleteTotal}
                                </Badge>
                            </div>

                            <div className="grid w-full gap-2 sm:grid-cols-2 lg:w-auto lg:grid-cols-[12rem_12rem_16rem]">
                                <Select
                                    value={discipline}
                                    onValueChange={setDiscipline}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Disciplina" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todas las disciplinas
                                        </SelectItem>
                                        {athleteFilters.disciplines.map(
                                            (option) => (
                                                <SelectItem
                                                    key={option}
                                                    value={option}
                                                >
                                                    {option}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={category}
                                    onValueChange={setCategory}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Categoría" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todas las categorías
                                        </SelectItem>
                                        {athleteFilters.categories.map(
                                            (option) => (
                                                <SelectItem
                                                    key={option}
                                                    value={option}
                                                >
                                                    {option}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>

                                <div className="relative sm:col-span-2 lg:col-span-1">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                    <Input
                                        type="search"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Buscar atletas"
                                        aria-label="Buscar atletas activos"
                                        className="pr-9 pl-9"
                                    />
                                    {filtering ? (
                                        <LoaderCircle className="text-muted-foreground absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin" />
                                    ) : null}
                                </div>
                            </div>
                        </div>

                        <div
                            className={`grid grid-cols-2 gap-3 transition-opacity sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 ${filtering ? 'opacity-60' : ''}`}
                            aria-busy={filtering}
                        >
                            {athletes.map((athlete) => (
                                <Card
                                    key={athlete.id}
                                    size="sm"
                                    className="relative rounded-lg text-center shadow-none"
                                >
                                    {canUpdateAthlete ? (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="absolute top-2 right-2"
                                                    aria-label={`Editar a ${athlete.name}`}
                                                    asChild
                                                >
                                                    <Link
                                                        href={federations.athletes.edit.url(
                                                            {
                                                                federation:
                                                                    federation.id,
                                                                athlete:
                                                                    athlete.id,
                                                            },
                                                        )}
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Link>
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                Editar atleta
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : null}
                                    <CardContent className="flex min-w-0 flex-col items-center px-3">
                                        <Avatar className="size-14">
                                            {athlete.profile_image_url ? (
                                                <AvatarImage
                                                    src={
                                                        athlete.profile_image_url
                                                    }
                                                    alt={athlete.name}
                                                />
                                            ) : null}
                                            <AvatarFallback className="text-sm font-medium">
                                                {initials(athlete.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <CardTitle className="mt-3 line-clamp-2 text-sm">
                                            {canViewAthlete ? (
                                                <Link
                                                    href={federations.athletes.show.url(
                                                        {
                                                            federation:
                                                                federation.id,
                                                            athlete: athlete.id,
                                                        },
                                                    )}
                                                    className="hover:text-primary underline-offset-4 hover:underline"
                                                >
                                                    {athlete.name}
                                                </Link>
                                            ) : (
                                                athlete.name
                                            )}
                                        </CardTitle>
                                        <CardDescription className="mt-0.5 truncate text-xs">
                                            {athlete.discipline}
                                        </CardDescription>
                                        <div className="mt-2">
                                            <AthletePoints {...athlete} />
                                        </div>
                                        {athlete.category ? (
                                            <Badge
                                                variant="secondary"
                                                className="mt-2 max-w-full truncate"
                                            >
                                                {athlete.category}
                                            </Badge>
                                        ) : null}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {!filtering && athletes.length === 0 ? (
                            <div className="border-border flex min-h-40 items-center justify-center rounded-lg border border-dashed px-6 text-center">
                                <p className="text-muted-foreground text-sm">
                                    No encontramos atletas activos con estos
                                    filtros.
                                </p>
                            </div>
                        ) : null}

                        <div
                            ref={loaderRef}
                            className="flex min-h-16 items-center justify-center"
                            aria-live="polite"
                        >
                            {loadingMore ? (
                                <span className="text-muted-foreground flex items-center gap-2 text-sm">
                                    <LoaderCircle className="size-4 animate-spin" />
                                    Cargando atletas
                                </span>
                            ) : null}
                            {loadError ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-destructive text-sm">
                                        {loadError}
                                    </span>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => void loadMore()}
                                    >
                                        Reintentar
                                    </Button>
                                </div>
                            ) : null}
                            {!filtering && !nextPageUrl && athletes.length ? (
                                <span className="text-muted-foreground text-sm">
                                    Mostrando todos los atletas activos
                                </span>
                            ) : null}
                        </div>
                    </section>
                )}
                {activeTab === 'teams' && teamPanel && (
                    <section
                        role="tabpanel"
                        id="federation-panel-teams"
                        aria-labelledby="federation-tab-teams"
                    >
                        <Teams
                            key={federation.id}
                            federation={federation}
                            {...teamPanel}
                        />
                    </section>
                )}
                {activeTab === 'catalogs' && catalogPanel && (
                    <section
                        role="tabpanel"
                        id="federation-panel-catalogs"
                        aria-labelledby="federation-tab-catalogs"
                    >
                        <Catalogs
                            key={federation.id}
                            federation={federation.id}
                            {...catalogPanel}
                        />
                    </section>
                )}
                <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => uploadMedia('logo_image', event)}
                />
                <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => uploadMedia('cover_image', event)}
                />
            </div>
        </AppLayout>
    );
}
