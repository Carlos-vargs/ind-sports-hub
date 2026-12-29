import InputError from '@/Components/InputError';
import ChoiceField, {
    dictionaryOptions,
} from '@/components/sports/choice-field';
import { RecordField } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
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
import { fieldLabel } from '@/lib/field-label';
import {
    ChevronDown,
    ChevronUp,
    ListMinus,
    Trash2,
    Undo2,
    UsersRound,
} from 'lucide-react';
import { Fragment, useState, type FocusEvent } from 'react';
import { medals, outcomes } from './types';
import {
    acceptsResultInput,
    resultPlaceholders,
    ResultValues,
    WorksheetRow as Row,
    rowChanged,
    trialLabel,
    WorksheetEntry,
} from './worksheet';

const cellControl =
    'h-7 min-w-0 rounded-none border-transparent px-1 py-0 text-sm shadow-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-inset aria-invalid:border-destructive';

export default function WorksheetRow({
    row,
    entryMode = false,
    onEditRoster,
    number,
    entries,
    canUpdate,
    disabled,
    errors,
    onChange,
    onValidate,
    onRemove,
    onRemoveTrial,
    pendingDelete,
    onDelete,
    onUndoDelete,
}: {
    row: Row;
    entryMode?: boolean;
    onEditRoster?: () => void;
    number: number;
    entries: WorksheetEntry[];
    canUpdate: boolean;
    disabled: boolean;
    errors: Record<string, string>;
    onChange: (row: Row) => void;
    onValidate: () => void;
    onRemove: () => void;
    onRemoveTrial?: () => void;
    pendingDelete: boolean;
    onDelete: () => void;
    onUndoDelete: () => void;
}) {
    const entryLabel = (entry: WorksheetEntry) =>
        entryMode ? entry.entry_name : trialLabel(entry);
    const [expanded, setExpanded] = useState(false);
    const validateOnBlur = (event: FocusEvent<HTMLTableRowElement>) => {
        // Let save validate once, so new error text cannot move the button mid-click.
        if (
            event.relatedTarget instanceof Element &&
            event.relatedTarget.closest('[data-worksheet-save]')
        )
            return;
        if (!pendingDelete) onValidate();
    };
    const prefix = `rows.${row.key}.`;
    const error = (field: string) =>
        pendingDelete ? undefined : errors[prefix + field];
    const editable = canUpdate && !disabled && !pendingDelete && !!row.entry;
    const set = (field: keyof ResultValues, value: string | boolean) => {
        if (typeof value === 'string' && !acceptsResultInput(field, value))
            return;
        onChange({
            ...row,
            values: {
                ...row.values,
                [field]: value,
                ...(field === 'is_final' && !value ? { medal: '' } : {}),
            },
        });
    };
    const input = (
        key: 'phase' | 'attempt' | 'mark' | 'unit' | 'position',
        label: string,
    ) => {
        const optional =
            key !== 'phase' && !(key === 'unit' && !!row.values.mark);
        const id = `${row.key}-${key}`;
        return (
            <td className="border-r p-1 align-top [&_p]:break-words">
                {canUpdate ? (
                    <Input
                        id={id}
                        aria-label={`${fieldLabel(label, optional)} · fila ${number}`}
                        aria-invalid={!!error(key)}
                        aria-describedby={
                            error(key) ? `${id}-error` : undefined
                        }
                        placeholder={resultPlaceholders[key]}
                        value={row.values[key]}
                        onChange={(event) => set(key, event.target.value)}
                        disabled={!editable}
                        inputMode={
                            ['attempt', 'position'].includes(key)
                                ? 'numeric'
                                : key === 'mark'
                                  ? 'decimal'
                                  : 'text'
                        }
                        className={cellControl}
                    />
                ) : (
                    <span>{row.values[key] || '—'}</span>
                )}
                <InputError
                    id={`${id}-error`}
                    className="text-xs leading-snug [overflow-wrap:anywhere]"
                    message={error(key)}
                />
            </td>
        );
    };
    const detailFields = [
        ['score', 'Puntuación propia'],
        ['opponent_score', 'Puntuación rival'],
        ['opponent', 'Rival'],
        ['opponent_representation', 'Representación del rival'],
        ['notes', 'Observaciones'],
    ] as const;
    const hasDetailError =
        detailFields.some(([key]) => error(key)) ||
        error('outcome') ||
        error('recognized_participant_id');
    return (
        <Fragment>
            <tr
                onBlur={validateOnBlur}
                aria-label={`Resultado ${number}: ${row.entry?.name ?? 'Sin prueba'}`}
                data-row-key={row.key}
                className="border-b"
            >
                <td className="bg-background dark:bg-card sticky left-0 z-10 w-40 max-w-40 min-w-40 border-r p-1 align-top sm:w-55 sm:max-w-55 sm:min-w-55">
                    {row.key.startsWith('new_') && canUpdate ? (
                        <div className="[&_[data-slot=select-trigger]]:focus-visible:border-ring [&_[data-slot=select-trigger]]:h-7 [&_[data-slot=select-trigger]]:rounded-none [&_[data-slot=select-trigger]]:border-transparent [&_[data-slot=select-trigger]]:px-1 [&_[data-slot=select-trigger]]:py-0 [&_[data-slot=select-trigger]]:focus-visible:ring-1 [&_[data-slot=select-trigger]]:focus-visible:ring-inset [&_label]:sr-only">
                            <ChoiceField
                                label={`${entryMode ? 'Inscripción' : 'Prueba'} · fila ${number}`}
                                emptyLabel={
                                    entryMode
                                        ? 'Elige un atleta o equipo'
                                        : entryMode
                                          ? 'Elige un atleta o equipo'
                                          : 'Elige una prueba'
                                }
                                value={
                                    row.entry
                                        ? row.entry.id
                                            ? `entry_${row.entry.id}`
                                            : `trial_${row.entry.trial_id}`
                                        : ''
                                }
                                options={entries.map((entry) => ({
                                    value: entry.id
                                        ? `entry_${entry.id}`
                                        : `trial_${entry.trial_id}`,
                                    label:
                                        entryLabel(entry) +
                                        (!entryMode &&
                                        entry.participation_kind === 'team'
                                            ? ` · ${entry.entry_name}`
                                            : ''),
                                }))}
                                onChange={(value) =>
                                    onChange({
                                        ...row,
                                        entry:
                                            entries.find(
                                                (entry) =>
                                                    (entry.id
                                                        ? `entry_${entry.id}`
                                                        : `trial_${entry.trial_id}`) ===
                                                    value,
                                            ) ?? null,
                                        values: {
                                            ...row.values,
                                            recognized_participant_id: '',
                                        },
                                    })
                                }
                                disabled={disabled}
                            />
                        </div>
                    ) : (
                        <Tooltip disableHoverableContent>
                            <TooltipTrigger asChild>
                                <p
                                    tabIndex={0}
                                    className="focus-visible:ring-ring truncate leading-7 font-medium outline-none focus-visible:ring-1 focus-visible:ring-inset"
                                >
                                    {row.entry
                                        ? entryLabel(row.entry)
                                        : entryMode
                                          ? 'Elige un atleta o equipo'
                                          : 'Elige una prueba'}
                                </p>
                            </TooltipTrigger>
                            <TooltipContent>
                                {row.entry
                                    ? entryLabel(row.entry)
                                    : entryMode
                                      ? 'Elige un atleta o equipo'
                                      : 'Elige una prueba'}
                            </TooltipContent>
                        </Tooltip>
                    )}
                    {row.entry?.participation_kind === 'team' && (
                        <p
                            className="text-muted-foreground truncate text-xs"
                            title={`Equipo: ${row.entry.entry_name} · Resultado compartido`}
                        >
                            Equipo: {row.entry.entry_name} · Resultado
                            compartido
                        </p>
                    )}
                    {row.entry?.id === 0 && (
                        <p className="text-muted-foreground truncate text-xs">
                            Inscripción pendiente
                        </p>
                    )}
                    {pendingDelete && (
                        <p className="text-destructive text-xs">
                            Eliminación pendiente
                        </p>
                    )}
                    {!pendingDelete && rowChanged(row) && (
                        <p className="text-muted-foreground truncate text-xs">
                            Cambios pendientes
                        </p>
                    )}
                    <InputError
                        message={
                            error('trial_id') ||
                            error('entry_id') ||
                            error('id')
                        }
                    />
                </td>
                {input('phase', 'Fase')}
                {input('attempt', 'Intento')}
                {input('mark', 'Marca')}
                {input('unit', 'Unidad')}
                {input('position', 'Posición')}
                <td className="border-r p-1 align-top [&_p]:break-words">
                    <Checkbox
                        className="mx-auto mt-1.5"
                        aria-label={`Final · fila ${number}`}
                        checked={row.values.is_final}
                        disabled={!editable}
                        onCheckedChange={(checked) =>
                            set('is_final', checked === true)
                        }
                    />
                    <InputError message={error('is_final')} />
                </td>
                <td className="border-r p-1 align-top [&_p]:break-words">
                    {canUpdate ? (
                        <Select
                            value={row.values.medal || '__empty'}
                            disabled={!editable || !row.values.is_final}
                            onValueChange={(value) =>
                                set('medal', value === '__empty' ? '' : value)
                            }
                        >
                            <SelectTrigger
                                className={cellControl}
                                aria-label={`Medalla (opcional) · fila ${number}`}
                                aria-invalid={!!error('medal')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="__empty">
                                    Sin medalla
                                </SelectItem>
                                {Object.entries(medals).map(
                                    ([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    ) : (
                        (medals[row.values.medal] ?? '—')
                    )}
                    <InputError message={error('medal')} />
                </td>
                <td className="p-1 align-top">
                    <div
                        className="flex flex-nowrap justify-end gap-1"
                        aria-label={`Acciones de fila ${number}`}
                    >
                        {[
                            {
                                label:
                                    expanded || hasDetailError
                                        ? 'Ocultar detalles'
                                        : 'Detalles',
                                Icon:
                                    expanded || hasDetailError
                                        ? ChevronUp
                                        : ChevronDown,
                                visible: true,
                                disabled: false,
                                onClick: () => setExpanded(!expanded),
                                details: true,
                            },
                            {
                                label: pendingDelete
                                    ? 'Deshacer eliminación'
                                    : row.deleteBlockReason ||
                                      'Eliminar resultado',
                                Icon: pendingDelete ? Undo2 : Trash2,
                                visible: canUpdate && !!row.resultId,
                                disabled:
                                    disabled ||
                                    (!pendingDelete && !row.canDeleteResult),
                                onClick: pendingDelete
                                    ? onUndoDelete
                                    : onDelete,
                                details: false,
                            },
                            {
                                label: 'Editar nómina',
                                Icon: UsersRound,
                                visible: canUpdate && !!onEditRoster,
                                disabled: disabled || pendingDelete,
                                onClick: onEditRoster,
                                details: false,
                            },
                            {
                                label: 'Quitar fila',
                                Icon: Trash2,
                                visible: canUpdate && !row.resultId,
                                disabled,
                                onClick: onRemove,
                                details: false,
                            },
                            {
                                label: 'Quitar prueba',
                                Icon: ListMinus,
                                visible: canUpdate && !!onRemoveTrial,
                                disabled,
                                onClick: onRemoveTrial,
                                details: false,
                            },
                        ]
                            .filter((action) => action.visible)
                            .map((action) => {
                                const button = (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9 shrink-0 rounded-sm sm:size-7 [@media(pointer:coarse)]:size-9!"
                                        aria-label={action.label}
                                        aria-expanded={
                                            action.details
                                                ? expanded || !!hasDetailError
                                                : undefined
                                        }
                                        aria-controls={
                                            action.details
                                                ? `${row.key}-details`
                                                : undefined
                                        }
                                        disabled={action.disabled}
                                        onClick={action.onClick}
                                    >
                                        <action.Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                );
                                return (
                                    <Tooltip
                                        disableHoverableContent
                                        key={
                                            action.details
                                                ? 'details'
                                                : action.label
                                        }
                                    >
                                        <TooltipTrigger asChild>
                                            {action.disabled ? (
                                                <span className="inline-flex shrink-0">
                                                    {button}
                                                </span>
                                            ) : (
                                                button
                                            )}
                                        </TooltipTrigger>
                                        <TooltipContent side="top">
                                            {action.label}
                                        </TooltipContent>
                                    </Tooltip>
                                );
                            })}
                    </div>
                </td>
            </tr>
            {(expanded || !!hasDetailError) && (
                <tr id={`${row.key}-details`} onBlur={validateOnBlur}>
                    <td colSpan={9} className="bg-muted/30 border-b p-2">
                        <fieldset
                            disabled={!editable}
                            className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 [&_[data-slot=select-trigger]]:h-7 [&_[data-slot=select-trigger]]:rounded-sm [&_[data-slot=select-trigger]]:px-1.5 [&_input]:h-7 [&_input]:rounded-sm [&_input]:px-1.5 [&_input]:py-0 [&_label]:text-xs [&_textarea]:min-h-12 [&_textarea]:resize-y [&_textarea]:rounded-sm [&_textarea]:px-1.5 [&_textarea]:py-1 [&>div]:gap-1 [&>div]:space-y-1"
                        >
                            <legend className="sr-only">
                                Detalles de fila {number}
                            </legend>
                            {detailFields
                                .filter(([key]) => key !== 'notes')
                                .map(([key, label]) => (
                                    <RecordField
                                        key={key}
                                        label={label}
                                        placeholder={resultPlaceholders[key]}
                                        optional
                                        maxLength={
                                            key === 'score' ||
                                            key === 'opponent_score'
                                                ? 100
                                                : 255
                                        }
                                        value={row.values[key]}
                                        onChange={(value) => set(key, value)}
                                        error={error(key)}
                                    />
                                ))}
                            <div className="lg:col-span-2">
                                <ChoiceField
                                    label="Desenlace"
                                    emptyLabel="Elige un desenlace"
                                    labelOptional
                                    optional
                                    value={row.values.outcome}
                                    options={dictionaryOptions(outcomes)}
                                    onChange={(value) => set('outcome', value)}
                                    disabled={!editable}
                                    error={error('outcome')}
                                />
                            </div>
                            {row.entry?.participation_kind === 'team' && (
                                <div className="lg:col-span-2">
                                    <ChoiceField
                                        label="Reconocimiento individual dentro del equipo"
                                        emptyLabel="Elige un integrante"
                                        labelOptional
                                        optional
                                        value={
                                            row.values.recognized_participant_id
                                        }
                                        options={row.entry.members.map(
                                            (member) => ({
                                                value: String(member.id),
                                                label: member.name,
                                            }),
                                        )}
                                        onChange={(value) =>
                                            set(
                                                'recognized_participant_id',
                                                value,
                                            )
                                        }
                                        disabled={!editable}
                                        error={error(
                                            'recognized_participant_id',
                                        )}
                                    />
                                </div>
                            )}
                            <div className="col-span-full">
                                <RecordField
                                    label="Observaciones"
                                    placeholder={resultPlaceholders.notes}
                                    optional
                                    type="textarea"
                                    rows={2}
                                    maxLength={5000}
                                    value={row.values.notes}
                                    onChange={(value) => set('notes', value)}
                                    error={error('notes')}
                                />
                            </div>
                        </fieldset>
                    </td>
                </tr>
            )}
        </Fragment>
    );
}
