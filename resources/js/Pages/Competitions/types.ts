export type ActivityCounts = Record<
    'total' | 'pending' | 'planned' | 'completed' | 'suspended' | 'cancelled',
    number
>;

export function activityStatusTone(
    status: string,
): 'warning' | 'danger' | 'success' | 'outline' {
    switch (status) {
        case 'pending':
        case 'planned':
            return 'warning';
        case 'completed':
            return 'success';
        case 'suspended':
        case 'cancelled':
            return 'danger';
        default:
            return 'outline';
    }
}

export type FederationOption = { id: number; name: string; acronym: string };
export type NamedOption = {
    id: number;
    name: string;
    kind?: string;
    is_active?: boolean;
};
export type AthleteOption = {
    id: number;
    first_name: string;
    last_name: string;
};
export type CompetitionRecord = {
    id: number;
    federation_id: number;
    federation?: FederationOption;
    title: string;
    calendar_year: number;
    scheduled_on: string | null;
    ends_on: string | null;
    date_precision: 'exact' | 'tentative' | 'unknown';
    activity_kind: string;
    status: string;
    scope: string | null;
    venue: string | null;
    location: string | null;
    organizer: string | null;
    category_notes: string | null;
    categories: NamedOption[];
    expected_athletes: number | null;
    expected_staff: number | null;
    types: string[] | null;
    planning_notes: string | null;
    change_reason: string | null;
    results: string | null;
    attendance: number | null;
    executed_amount?: string | null;
    referee_payment?: string | null;
};
export type ParticipantTrial = {
    id: number;
    trial_id: number;
    name: string;
    category: string | null;
    modality: string | null;
    participation_kind: 'individual' | 'team';
    has_results: boolean;
};
export type ConvokedParticipant = Participant & {
    discipline: string | null;
    category: string | null;
    entries: ParticipantTrial[];
};
export type Participant = {
    id: number;
    name: string;
    affiliation: string | null;
    athlete_id: number | null;
    person_id: number | null;
    role: string;
    status: string;
};
export type Person = NamedOption & {
    affiliation: string;
    role: string;
    user_id?: number | null;
};
export type EventResult = {
    id: number;
    competition_entry_id: number;
    recognized_participant_id: number | null;
    phase: string;
    attempt: number | null;
    position: number | null;
    mark: string | null;
    unit: string | null;
    score: string | null;
    opponent_score: string | null;
    opponent: string | null;
    opponent_representation: string | null;
    outcome: string | null;
    is_final: boolean;
    medal: string | null;
    notes: string | null;
};
export type Entry = NamedOption & {
    competition_trial_id: number;
    national_team_id: number | null;
    members: {
        id: number;
        competition_participant_id: number;
        athlete_id: number;
        name: string;
    }[];
    results: EventResult[];
};
export type Trial = NamedOption & {
    category_id: number | null;
    modality_id: number | null;
    participation_kind: 'individual' | 'team';
    category: NamedOption | null;
    modality: NamedOption | null;
    entries: Entry[];
};
export type Expense = {
    budget_allocation_id?: number | null;
    funding_status?: string;
    lock_version?: number;
    voided_at?: string | null;
    allocation?: { id: number; reference: string } | null;
    id: number;
    concept: string;
    amount: string;
    currency: string;
    kind: string;
    notes: string | null;
};
export type TeamOption = NamedOption & {
    memberships: {
        athlete_id: number;
        joined_on: string | null;
        left_on: string | null;
    }[];
};
export type LegacyPerformance = {
    id: number;
    athlete_id: number;
    achievements: string | null;
    results: string | null;
    athlete: AthleteOption;
};
export const participationStatuses: Record<string, string> = {
    called: 'Convocado',
    participated: 'Participó',
    withdrawn: 'Retirado',
};
export const medals: Record<string, string> = {
    gold: 'Oro',
    silver: 'Plata',
    bronze: 'Bronce',
};
export const outcomes: Record<string, string> = {
    win: 'Victoria',
    loss: 'Derrota',
    draw: 'Empate',
    qualified: 'Clasificado',
    eliminated: 'Eliminado',
    disqualified: 'Descalificado',
    did_not_start: 'No inició',
    did_not_finish: 'No terminó',
};
export const formatDate = (value: string | null) =>
    value ? value.slice(0, 10).split('-').reverse().join('/') : 'Por confirmar';
