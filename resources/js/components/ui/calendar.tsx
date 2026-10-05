import { cn } from '@/lib/utils';
import { type CSSProperties } from 'react';
import { DayPicker, type DayPickerProps } from 'react-day-picker';
import { es } from 'react-day-picker/locale';
import 'react-day-picker/style.css';

export function Calendar({ className, style, ...props }: DayPickerProps) {
    return (
        <DayPicker
            locale={es}
            weekStartsOn={0}
            showOutsideDays
            style={
                {
                    '--rdp-accent-color': 'var(--primary)',
                    '--rdp-accent-background-color': 'var(--accent)',
                    '--rdp-day_button-border-radius': 'var(--radius)',
                    '--rdp-day_button-height': '2.25rem',
                    '--rdp-day_button-width': '2.25rem',
                    '--rdp-day-height': '2.25rem',
                    '--rdp-day-width': '2.25rem',
                    ...style,
                } as CSSProperties
            }
            className={cn(
                '[&_.rdp-selected_.rdp-day_button]:bg-primary [&_.rdp-selected_.rdp-day_button]:text-primary-foreground p-3 [--rdp-accent-background-color:var(--accent)] [--rdp-accent-color:var(--primary)] [--rdp-day-height:2.25rem] [--rdp-day-width:2.25rem] [--rdp-day_button-border-radius:var(--radius)] [--rdp-day_button-height:2.25rem] [--rdp-day_button-width:2.25rem]',
                className,
            )}
            {...props}
        />
    );
}
