export interface User {
    id: number;
    first_name: string | null;
    last_name: string | null;
    name: string;
    email: string;
    phone: string | null;
    department: string | null;
    address: string | null;
    email_verified_at: string | null;
    notification_preferences: {
        institutional_updates: boolean;
        record_activity: boolean;
        reports_ready: boolean;
    } | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
        permissions: {
            viewFederations: boolean;
            accessAllFederations: boolean;
            viewReports: boolean;
            viewBudget: boolean;
            viewAthletes: boolean;
            viewCompetitions: boolean;
            viewUsers: boolean;
            createUsers: boolean;
            updateUsers: boolean;
            blockUsers: boolean;
            manageRoles: boolean;
        };
    };
    dateLimits: import('@/components/date-limits').DateLimits;
    budgetUnreadCount: number;
    navigation: {
        federations: Array<{
            id: number;
            name: string;
            acronym: string;
        }>;
    };
};
