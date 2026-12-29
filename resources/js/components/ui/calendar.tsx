import { clampDate, useDateLimits } from '@/components/date-limits';
import { buttonVariants } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { type ChangeEvent } from 'react';
import {
    DayButton,
    DayPicker,
    type ChevronProps,
    type DayButtonProps,
    type DayPickerProps,
    type DropdownProps,
} from 'react-day-picker';
import { es } from 'react-day-picker/locale';

export type CalendarProps = DayPickerProps & {
    navigationPosition?: 'right' | 'around';
    disableWeekends?: boolean;
    minDate?: Date;
    maxDate?: Date;
};

function CalendarDropdown({
    options,
    value,
    onChange,
    disabled,
    'aria-label': ariaLabel,
}: DropdownProps) {
    return (
        <Select
            value={String(value)}
            disabled={disabled}
            onValueChange={(next) => {
                // DayPicker's month/year handlers read only target.value.
                onChange?.({
                    target: { value: next },
                } as ChangeEvent<HTMLSelectElement>);
            }}
        >
            <SelectTrigger
                aria-label={ariaLabel}
                className="h-8 w-auto shrink-0 gap-1 px-2 text-xs [&_svg]:size-3"
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="start">
                {options?.map((option) => (
                    <SelectItem
                        key={option.value}
                        value={String(option.value)}
                        disabled={option.disabled}
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function CalendarDayButton({ modifiers, ...props }: DayButtonProps) {
    return (
        <DayButton
            {...props}
            modifiers={modifiers}
            data-selected-single={
                modifiers.selected &&
                !modifiers.range_start &&
                !modifiers.range_end &&
                !modifiers.range_middle
            }
            data-range-start={modifiers.range_start}
            data-range-end={modifiers.range_end}
            data-range-middle={modifiers.range_middle}
        />
    );
}

function CalendarChevron({ orientation, className }: ChevronProps) {
    const Icon =
        orientation === 'left'
            ? ArrowLeft
            : orientation === 'right'
              ? ArrowRight
              : ChevronDown;
    return <Icon className={cn('size-4', className)} aria-hidden />;
}

export function Calendar({
    className,
    classNames,
    components,
    formatters,
    disabled,
    minDate: minimum,
    maxDate: maximum,
    defaultMonth,
    month,
    disableWeekends = false,
    navigationPosition = 'right',
    captionLayout = 'dropdown',
    hideNavigation,
    ...props
}: CalendarProps) {
    const bounds = useDateLimits();
    const today = useDateLimits('birth').maxDate;
    const minDate = minimum ?? parseISO(bounds.minDate);
    const maxDate = maximum ?? parseISO(bounds.maxDate);
    const selectionProps: DayPickerProps =
        props.mode === 'range'
            ? {
                  ...props,
                  excludeDisabled: props.excludeDisabled ?? disableWeekends,
              }
            : props;
    const navigationButton = cn(
        buttonVariants({ variant: 'outline', size: 'icon' }),
        'size-8 bg-transparent p-0 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    );

    return (
        <DayPicker
            locale={es}
            weekStartsOn={0}
            showOutsideDays
            startMonth={minDate}
            endMonth={maxDate}
            today={parseISO(today)}
            navLayout={navigationPosition === 'right' ? 'after' : 'around'}
            captionLayout={captionLayout}
            hideNavigation={hideNavigation}
            {...selectionProps}
            defaultMonth={clampDate(
                defaultMonth ?? parseISO(today),
                minDate,
                maxDate,
            )}
            month={month ? clampDate(month, minDate, maxDate) : undefined}
            disabled={[
                { before: minDate },
                { after: maxDate },
                ...(Array.isArray(disabled)
                    ? disabled
                    : disabled === undefined
                      ? []
                      : [disabled]),
                ...(disableWeekends ? [{ dayOfWeek: [0, 6] }] : []),
            ]}
            className={cn('w-fit max-w-full p-3 text-sm', className)}
            formatters={{
                formatMonthDropdown: (date) =>
                    format(date, 'MMM', { locale: es }),
                ...formatters,
            }}
            classNames={{
                root: 'relative',
                months: 'relative flex flex-col gap-4 sm:flex-row',
                month: 'relative w-63',
                month_caption: cn(
                    'mb-3 flex h-8 items-center gap-2',
                    hideNavigation
                        ? 'justify-start'
                        : navigationPosition === 'right'
                          ? 'justify-start pr-18'
                          : 'justify-center px-9',
                ),
                caption_label: 'text-sm font-medium capitalize',
                dropdowns: 'flex min-w-0 items-center gap-1',
                nav: 'absolute top-0 right-0 flex items-center gap-1',
                button_previous: cn(
                    navigationButton,
                    navigationPosition === 'around' && 'absolute top-0 left-0',
                ),
                button_next: cn(
                    navigationButton,
                    navigationPosition === 'around' && 'absolute top-0 right-0',
                ),
                month_grid: 'w-full border-collapse',
                weekdays: '',
                weekday:
                    'text-muted-foreground h-9 w-9 text-center text-xs font-normal',
                week: '',
                day: 'group/day relative size-9 p-0 text-center text-sm',
                day_button: cn(
                    buttonVariants({ variant: 'ghost' }),
                    'size-9 rounded-full p-0 font-normal focus-visible:relative focus-visible:z-10 data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground',
                ),
                today: '[&_button]:ring-1 [&_button]:ring-inset [&_button]:ring-primary',
                outside: 'text-muted-foreground',
                disabled: 'text-muted-foreground opacity-40',
                hidden: 'invisible',
                selected: '',
                range_start: 'rounded-l-full bg-accent',
                range_end: 'rounded-r-full bg-accent',
                range_middle: 'bg-accent text-accent-foreground',
                ...classNames,
            }}
            components={{
                Dropdown: CalendarDropdown,
                DayButton: CalendarDayButton,
                Chevron: CalendarChevron,
                ...components,
            }}
        />
    );
}
