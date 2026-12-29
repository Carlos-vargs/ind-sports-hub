export type FinancialTone = 'warning' | 'danger' | 'success' | 'outline';

export function financialStatusTone(status: string): FinancialTone {
    switch (status) {
        case 'pending':
            return 'warning';
        case 'approved':
        case 'accepted':
        case 'linked':
            return 'success';
        case 'rejected':
        case 'cancelled':
        case 'voided':
        case 'insufficient':
            return 'danger';
        default:
            return 'outline';
    }
}

export function expenseStatus(expense: {
    voided_at?: string | null;
    kind: string;
    funding_status?: string;
    budget_allocation_id?: number | string | null;
}): { label: string; variant: FinancialTone } {
    if (expense.voided_at) return { label: 'Anulado', variant: 'danger' };
    if (expense.kind === 'planned')
        return { label: 'Presupuestado', variant: 'outline' };
    if (expense.funding_status === 'linked')
        return { label: 'Vinculado', variant: 'success' };
    return expense.budget_allocation_id
        ? { label: 'Presupuesto insuficiente', variant: 'danger' }
        : { label: 'Pendiente de asignación', variant: 'warning' };
}
