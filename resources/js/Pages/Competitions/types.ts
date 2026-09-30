export type FederationOption = { id: number; name: string; acronym: string };
export type CompetitionRecord = {
    id: number;
    federation_id: number;
    federation?: FederationOption;
    title: string;
    scheduled_on: string;
    types: string[] | null;
    planning_notes: string | null;
    change_reason: string | null;
    results: string | null;
    attendance: number | null;
    executed_amount: string | null;
    referee_payment: string | null;
};
