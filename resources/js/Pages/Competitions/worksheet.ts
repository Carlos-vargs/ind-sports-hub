import { EventResult, ParticipantTrial } from './types';

export type WorksheetEntry = ParticipantTrial & {
    entry_name: string;
    members: { id: number; name: string }[];
};
export type ResultValues = {
    phase: string;
    attempt: string;
    position: string;
    mark: string;
    unit: string;
    score: string;
    opponent_score: string;
    opponent: string;
    opponent_representation: string;
    outcome: string;
    is_final: boolean;
    medal: string;
    notes: string;
    recognized_participant_id: string;
};
export type LinkedHistory = { id: number; athlete_name: string; year: number };
export type WorksheetRecord = {
    linked_history: LinkedHistory[];
    can_delete_result: boolean;
    delete_block_reason: string | null;
    key: string;
    entry: WorksheetEntry;
    result: EventResult | null;
};
export type WorksheetRow = {
    linkedHistory: LinkedHistory[];
    canDeleteResult: boolean;
    deleteBlockReason: string | null;
    key: string;
    entry: WorksheetEntry | null;
    resultId: number | null;
    values: ResultValues;
    original: ResultValues;
};
export function resultValues(result?: EventResult | null): ResultValues {
    return {
        phase: result?.phase ?? '',
        attempt: String(result?.attempt ?? ''),
        position: String(result?.position ?? ''),
        mark: result?.mark ?? '',
        unit: result?.unit ?? '',
        score: result?.score ?? '',
        opponent_score: result?.opponent_score ?? '',
        opponent: result?.opponent ?? '',
        opponent_representation: result?.opponent_representation ?? '',
        outcome: result?.outcome ?? '',
        is_final: result?.is_final ?? false,
        medal: result?.medal ?? '',
        notes: result?.notes ?? '',
        recognized_participant_id: String(
            result?.recognized_participant_id ?? '',
        ),
    };
}
export const trialLabel = (entry: ParticipantTrial) =>
    [entry.name, entry.category, entry.modality].filter(Boolean).join(' · ');
export function worksheetRow(
    key: string,
    entry: WorksheetEntry | null,
    result?: EventResult | null,
    metadata?: WorksheetRecord,
): WorksheetRow {
    const values = resultValues(result);
    return {
        key,
        entry,
        resultId: result?.id ?? null,
        linkedHistory: metadata?.linked_history ?? [],
        canDeleteResult: metadata?.can_delete_result ?? false,
        deleteBlockReason: metadata?.delete_block_reason ?? null,
        values,
        original: values,
    };
}
export const rowChanged = (row: WorksheetRow) =>
    JSON.stringify(row.values) !== JSON.stringify(row.original);
export const rowHasInput = (row: WorksheetRow) =>
    Object.values(row.values).some((value) => value !== '' && value !== false);

export const resultFieldLabels: Record<string, string> = {
    trial_id: 'Prueba',
    entry_id: 'Participación',
    id: 'Resultado',
    phase: 'Fase',
    attempt: 'Intento',
    position: 'Posición',
    mark: 'Marca',
    unit: 'Unidad',
    score: 'Puntuación propia',
    opponent_score: 'Puntuación rival',
    opponent: 'Rival',
    opponent_representation: 'Representación del rival',
    outcome: 'Desenlace',
    is_final: 'Final',
    medal: 'Medalla',
    notes: 'Observaciones',
    recognized_participant_id: 'Reconocimiento individual',
};

export function acceptsResultInput(field: keyof ResultValues, value: string) {
    if (field === 'attempt' || field === 'position') return /^\d*$/.test(value);
    if (field === 'mark') return /^\d{0,14}(\.\d{0,4})?$/.test(value);
    return true;
}

export function validateWorksheetRow(
    row: WorksheetRow,
): Record<string, string> {
    if (!row.resultId && !rowHasInput(row)) return {};
    const errors: Record<string, string> = {};
    const add = (field: string, message: string) => {
        errors[`rows.${row.key}.${field}`] = message;
    };
    const value = row.values;
    if (!row.entry)
        add('trial_id', 'Selecciona una prueba para este resultado.');
    if (!value.phase.trim()) add('phase', 'La fase es obligatoria.');
    for (const field of ['attempt', 'position'] as const) {
        if (value[field] && !/^0*[1-9]\d*$/.test(value[field]))
            add(
                field,
                `${field === 'attempt' ? 'El intento' : 'La posición'} debe ser un número entero mayor o igual a 1.`,
            );
    }
    if (value.mark && !/^\d{1,14}(\.\d{1,4})?$/.test(value.mark))
        add(
            'mark',
            'La marca debe ser un número de hasta 14 dígitos enteros y 4 decimales, separados por un punto.',
        );
    if (value.mark && !value.unit.trim())
        add('unit', 'Indica la unidad de la marca.');
    for (const [field, max] of Object.entries({
        phase: 255,
        unit: 30,
        score: 100,
        opponent_score: 100,
        opponent: 255,
        opponent_representation: 255,
        notes: 5000,
    })) {
        if (
            Array.from(String(value[field as keyof ResultValues]).trim())
                .length > max
        )
            add(
                field,
                `${resultFieldLabels[field]} admite hasta ${max} caracteres.`,
            );
    }
    if (value.medal && !value.is_final)
        add('medal', 'Las medallas corresponden a premios finales.');
    return errors;
}

export const resultPlaceholders: Partial<Record<keyof ResultValues, string>> = {
    phase: 'Fase',
    attempt: 'Intento',
    mark: 'Marca',
    unit: 'Unidad',
    position: 'Posición',
    score: 'Puntuación propia',
    opponent_score: 'Puntuación rival',
    opponent: 'Nombre del rival',
    opponent_representation: 'Club o país',
    notes: 'Añade una observación',
};
