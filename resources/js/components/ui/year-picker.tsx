import { useDateLimits, type DateProfile } from '@/components/date-limits';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react';
import { useState } from 'react';

const pageSize = 12;

export function YearPicker({
    id,
    label,
    value,
    onChange,
    disabled,
    error,
    describedBy,
    dateProfile = 'history',
    minYear: minimum,
    maxYear: maximum,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    error?: boolean;
    describedBy?: string;
    dateProfile?: DateProfile;
    minYear?: number;
    maxYear?: number;
}) {
    const bounds = useDateLimits(dateProfile);
    const minYear = minimum ?? Number(bounds.minDate.slice(0, 4));
    const maxYear = maximum ?? Number(bounds.maxDate.slice(0, 4));
    const [open, setOpen] = useState(false);
    const selected = Number(value);
    const selectedIsValid = Number.isInteger(selected) && selected > 0;
    const pageStart = () =>
        minYear +
        Math.floor(
            (Math.min(
                maxYear,
                Math.max(minYear, selectedIsValid ? selected : maxYear),
            ) -
                minYear) /
                pageSize,
        ) *
            pageSize;
    const [firstYear, setFirstYear] = useState(pageStart);
    const lastYear = Math.min(firstYear + pageSize - 1, maxYear);

    return (
        <Popover
            open={open}
            onOpenChange={(nextOpen) => {
                if (nextOpen) setFirstYear(pageStart());
                setOpen(nextOpen);
            }}
        >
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
                    {selectedIsValid ? value : 'Seleccionar año'}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-64 max-w-[calc(100vw-2rem)] p-3"
                aria-label="Seleccionar año"
            >
                <div className="mb-3 flex h-8 items-center justify-between gap-2">
                    <span className="text-sm font-medium" aria-live="polite">
                        {firstYear}–{lastYear}
                    </span>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label="Años anteriores"
                            disabled={firstYear <= minYear}
                            onClick={() => setFirstYear(firstYear - pageSize)}
                        >
                            <ArrowLeft />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label="Años siguientes"
                            disabled={lastYear >= maxYear}
                            onClick={() => setFirstYear(firstYear + pageSize)}
                        >
                            <ArrowRight />
                        </Button>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {Array.from(
                        { length: lastYear - firstYear + 1 },
                        (_, index) => firstYear + index,
                    ).map((year) => (
                        <Button
                            key={year}
                            type="button"
                            variant={selected === year ? 'default' : 'ghost'}
                            aria-pressed={selected === year}
                            aria-label={`Seleccionar ${year}`}
                            onClick={() => {
                                onChange(String(year));
                                setOpen(false);
                            }}
                        >
                            {year}
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
