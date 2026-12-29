import { useDateLimits, type DateProfile } from '@/components/date-limits';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { format, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

export function DatePicker({
    id,
    label,
    value,
    onChange,
    disabled,
    error,
    describedBy,
    dateProfile = 'history',
    minDate,
    maxDate,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    error?: boolean;
    describedBy?: string;
    dateProfile?: DateProfile;
    minDate?: Date;
    maxDate?: Date;
}) {
    const bounds = useDateLimits(dateProfile);
    const [open, setOpen] = useState(false);
    const parsed = value ? parseISO(value) : undefined;
    const selected = parsed && isValid(parsed) ? parsed : undefined;
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    aria-label={label}
                    aria-invalid={error}
                    aria-describedby={describedBy}
                    className="h-8 w-full justify-start text-left font-normal"
                >
                    <CalendarDays />
                    {selected ? (
                        format(selected, 'PPP', { locale: es })
                    ) : (
                        <span className="text-muted-foreground">
                            Seleccionar fecha
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto max-w-[calc(100vw-2rem)] p-0">
                <Calendar
                    mode="single"
                    minDate={minDate ?? parseISO(bounds.minDate)}
                    maxDate={maxDate ?? parseISO(bounds.maxDate)}
                    selected={selected}
                    defaultMonth={selected}
                    autoFocus
                    onSelect={(date) => {
                        onChange(date ? format(date, 'yyyy-MM-dd') : '');
                        setOpen(false);
                    }}
                />
                <div className="flex justify-end border-t p-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            onChange('');
                            setOpen(false);
                        }}
                    >
                        Limpiar fecha
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
