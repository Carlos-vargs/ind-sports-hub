export const statusLabels: Record<string, string> = {
    pending: 'Pendiente',
    accepted: 'Aceptado',
    cancelled: 'Cancelado',
};
export const months = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
];
export type BudgetAllocation = {
    exchange_rate?: string | null;
    is_simulated: boolean;
    id: number;
    reference: string;
    amount: string;
    currency: string;
    status: string;
    issued_on: string;
    federation: { id: number; name: string; acronym: string };
    creator: { id: number; name: string };
    recipient: { id: number; name: string } | null;
    period_year: number;
    period_month: number;
    rendered_year: number | null;
    rendered_month: number | null;
    concept: string;
    rendered_amount: string | null;
    bank_name: string | null;
    account_holder: string | null;
    destination_account: string | null;
    check_number: string | null;
    transfer_number: string | null;
    observations: string | null;
    daf_responsible: string | null;
    planning_responsible: string | null;
    federation_followup_responsible: string | null;
    accounting_analyst: string | null;
    accepted_at: string | null;
    created_at: string;
    events: {
        id: number;
        from_status: string | null;
        to_status: string;
        observations: string | null;
        created_at: string;
        user: { name: string };
    }[];
};
