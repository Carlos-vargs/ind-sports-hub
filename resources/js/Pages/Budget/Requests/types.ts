export type FundingRequest = {
    id: number;
    competition_id: number;
    amount: string;
    currency: string;
    status: 'pending' | 'approved' | 'rejected';
    notes?: string | null;
    review_notes?: string | null;
    created_at: string;
    reviewed_at?: string | null;
    competition?: {
        id: number;
        title: string;
        federation_id: number;
        federation?: { name: string };
    };
    requester?: { name: string };
    reviewer?: { name: string } | null;
    allocation?: { id: number; reference: string; status: string } | null;
    expenses?: {
        id: number;
        concept: string;
        amount: string;
        currency: string;
        notes: string | null;
    }[];
};
export const requestStatuses = {
    pending: 'Pendiente de revisión IND',
    approved: 'Aprobada',
    rejected: 'Rechazada',
};
