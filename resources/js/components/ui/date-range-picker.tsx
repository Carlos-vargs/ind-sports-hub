import { useDateLimits } from '@/components/date-limits';
import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { fieldLabel } from '@/lib/field-label';
import { format, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

export type DateRangeValue = { from: string; to: string };

function parseDate(value: string) {
    const date = value ? parseISO(value) : undefined;
    return date && isValid(date) ? date : undefined;
}

function displayDate(value: string) {
    const date = parseDate(value);
    return date ? format(date, 'PPP', { locale: es }) : 'Sin registrar';
}

export function DateRangePicker({
    id,
    label,
    value,
    onChange,
    disabled = false,
    errors,
    fromLabel = 'Inicio',
    toLabel = 'Fin',
    optional = false,
    compact = false,
    minDate,
    maxDate,
}: {
    id: string;
    label: string;
    value: DateRangeValue;
    onChange: (value: DateRangeValue) => void;
    disabled?: boolean;
    errors?: Partial<Record<keyof DateRangeValue, string>>;
    fromLabel?: string;
    toLabel?: string;
    optional?: boolean;
    compact?: boolean;
    minDate?: Date;
    maxDate?: Date;
}) {
    const today = useDateLimits('birth').maxDate;
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState<keyof DateRangeValue>('from');
    const [month, setMonth] = useState<Date>();
    const from = parseDate(value.from);
    const to = parseDate(value.to);
    const describedBy =
        (['from', 'to'] as const)
            .filter((key) => errors?.[key])
            .map((key) => `${id}-${key}-error`)
            .join(' ') || undefined;

    return (
        <div className="min-w-0 space-y-2">
            <Label htmlFor={id}>{fieldLabel(label, optional)}</Label>
            <Popover
                open={open}
                onOpenChange={(next) => {
                    if (next) {
                        setActive('from');
                        setMonth(from ?? to ?? parseISO(today));
                    }
                    setOpen(next);
                }}
            >
                <PopoverTrigger asChild>
                    <Button
                        id={id}
                        type="button"
                        variant="outline"
                        disabled={disabled}
                        aria-label={fieldLabel(label, optional)}
                        aria-invalid={Boolean(errors?.from || errors?.to)}
                        aria-describedby={describedBy}
                        className="w-full min-w-0 justify-start text-left font-normal"
                    >
                        <CalendarDays />
                        <span className="min-w-0 truncate" aria-live="polite">
                            {from || to
                                ? `${displayDate(value.from)} – ${displayDate(value.to)}`
                                : 'Seleccionar período'}
                        </span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-69 max-w-[calc(100vw-2rem)] p-0"
                    aria-label={label}
                >
                    {!compact && (
                        <div
                            className="grid grid-cols-2 gap-2 border-b p-3"
                            role="group"
                            aria-label="Extremo del período"
                        >
                            {(['from', 'to'] as const).map((key) => (
                                <Button
                                    key={key}
                                    type="button"
                                    variant={
                                        active === key ? 'secondary' : 'ghost'
                                    }
                                    aria-pressed={active === key}
                                    aria-invalid={Boolean(errors?.[key])}
                                    aria-describedby={
                                        errors?.[key]
                                            ? `${id}-${key}-error`
                                            : undefined
                                    }
                                    disabled={disabled}
                                    className="h-auto min-w-0 flex-col items-start gap-1 p-2 text-left whitespace-normal"
                                    onClick={() => {
                                        setActive(key);
                                        setMonth(
                                            parseDate(value[key]) ??
                                                from ??
                                                to ??
                                                parseISO(today),
                                        );
                                    }}
                                >
                                    <span>
                                        {fieldLabel(
                                            key === 'from'
                                                ? fromLabel
                                                : toLabel,
                                            optional,
                                        )}
                                    </span>
                                    <span className="text-muted-foreground text-xs font-normal">
                                        {displayDate(value[key])}
                                    </span>
                                </Button>
                            ))}
                        </div>
                    )}
                    <Calendar
                        mode="range"
                        minDate={minDate}
                        maxDate={maxDate}
                        month={month}
                        onMonthChange={setMonth}
                        selected={
                            from || to ? { from: from ?? to, to } : undefined
                        }
                        disabled={
                            disabled
                                ? true
                                : !compact && active === 'from' && to
                                  ? { after: to }
                                  : active === 'to' && from
                                    ? { before: from }
                                    : undefined
                        }
                        autoFocus
                        onSelect={(_range, date, modifiers) => {
                            if (disabled || modifiers.disabled) return;
                            const next = {
                                ...(compact && active === 'from'
                                    ? { from: '', to: '' }
                                    : value),
                                [active]: format(date, 'yyyy-MM-dd'),
                            };
                            if (next.from && next.to && next.to < next.from)
                                return;
                            onChange(next);
                            if (active === 'from') setActive('to');
                            else setOpen(false);
                        }}
                    />
                    <div className="flex justify-between gap-2 border-t p-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={
                                disabled ||
                                (compact ? !from && !to : !value[active])
                            }
                            onClick={() => {
                                onChange(
                                    compact
                                        ? { from: '', to: '' }
                                        : { ...value, [active]: '' },
                                );
                                if (compact) setActive('from');
                            }}
                        >
                            {compact
                                ? 'Limpiar período'
                                : active === 'from'
                                  ? 'Limpiar inicio'
                                  : 'Limpiar fin'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(false)}
                        >
                            Listo
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>
            {(['from', 'to'] as const).map((key) => (
                <div key={key} id={`${id}-${key}-error`}>
                    <InputError message={errors?.[key]} />
                </div>
            ))}
        </div>
    );
}
