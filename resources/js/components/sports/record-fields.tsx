import { type DateProfile } from '@/components/date-limits';
import InputError from '@/Components/InputError';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { YearPicker } from '@/components/ui/year-picker';
import { fieldLabel } from '@/lib/field-label';
import { type ChangeEvent, type ReactNode, useId } from 'react';

export function RecordSection({
    title,
    description,
    children,
    className = '',
}: {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <Card className={`rounded-lg shadow-none ${className}`}>
            <CardHeader className="border-b">
                <CardTitle>{title}</CardTitle>
                {description && (
                    <CardDescription>{description}</CardDescription>
                )}
            </CardHeader>
            <CardContent className="space-y-5">{children}</CardContent>
        </Card>
    );
}

export function RecordField({
    label,
    value,
    onChange,
    error,
    type = 'text',
    required = false,
    optional = false,
    disabled = false,
    readOnly = false,
    maxLength = 255,
    rows = 4,
    placeholder,
    dateProfile = 'history',
    minDate,
    maxDate,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: 'text' | 'number' | 'textarea' | 'date' | 'money' | 'year';
    required?: boolean;
    optional?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    maxLength?: number;
    rows?: number;
    placeholder?: string;
    dateProfile?: DateProfile;
    minDate?: Date;
    maxDate?: Date;
}) {
    const id = useId();
    const props = {
        id,
        placeholder,
        value,
        required,
        disabled,
        readOnly,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
        onChange: (
            event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => {
            const next = event.target.value.replace(',', '.');
            if (type !== 'money') {
                onChange(event.target.value);
            } else if (
                /^(?:0|[1-9][0-9]{0,11})?(?:\.[0-9]{0,2})?$/.test(next)
            ) {
                onChange(next.startsWith('.') ? `0${next}` : next);
            }
        },
    };
    return (
        <div className="min-w-0 space-y-2">
            <Label htmlFor={id}>
                {fieldLabel(label, optional && !required)}
            </Label>
            {type === 'date' ? (
                <DatePicker
                    dateProfile={dateProfile}
                    minDate={minDate}
                    maxDate={maxDate}
                    id={id}
                    label={fieldLabel(label, optional && !required)}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    error={Boolean(error)}
                    describedBy={error ? `${id}-error` : undefined}
                />
            ) : type === 'year' ? (
                <YearPicker
                    id={id}
                    label={fieldLabel(label, optional && !required)}
                    value={value}
                    onChange={onChange}
                    dateProfile={dateProfile}
                    disabled={disabled}
                    error={Boolean(error)}
                    describedBy={error ? `${id}-error` : undefined}
                />
            ) : type === 'textarea' ? (
                <Textarea {...props} rows={rows} maxLength={maxLength} />
            ) : (
                <Input
                    {...props}
                    type={type === 'money' ? 'text' : type}
                    inputMode={type === 'money' ? 'decimal' : undefined}
                    min={type === 'number' ? 0 : undefined}
                    step={type === 'number' ? 1 : undefined}
                    maxLength={
                        type === 'money'
                            ? 15
                            : type === 'text'
                              ? maxLength
                              : undefined
                    }
                />
            )}
            <div id={`${id}-error`}>
                <InputError message={error} />
            </div>
        </div>
    );
}

export function UnknownBoolean({
    label,
    optional = false,
    value,
    onChange,
    error,
    disabled,
}: {
    label: string;
    optional?: boolean;
    value: boolean | null;
    onChange: (value: boolean | null) => void;
    error?: string;
    disabled: boolean;
}) {
    const id = useId();
    return (
        <div className="min-w-0 space-y-2">
            <Label htmlFor={id}>{fieldLabel(label, optional)}</Label>
            <Select
                value={value === null ? 'unknown' : value ? 'yes' : 'no'}
                onValueChange={(value) =>
                    onChange(value === 'unknown' ? null : value === 'yes')
                }
                disabled={disabled}
            >
                <SelectTrigger
                    id={id}
                    className="w-full"
                    aria-invalid={Boolean(error)}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="unknown">Sin registrar</SelectItem>
                    <SelectItem value="yes">Sí</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                </SelectContent>
            </Select>
            <InputError message={error} />
        </div>
    );
}

export type AnnualReport = {
    year: number;
    national_ranking: string | null;
    international_ranking: string | null;
    achievements: string | null;
};
export function RecordHistory({
    history,
    onSelect,
    disabled,
}: {
    history: AnnualReport[];
    onSelect: (year: number) => void;
    disabled: boolean;
}) {
    return (
        <RecordSection
            title="Historial anual"
            description="Selecciona un año para consultar o editar su registro."
        >
            {history.length ? (
                <ul className="space-y-3">
                    {history.map((record) => (
                        <li key={record.year} className="rounded-md border p-3">
                            <button
                                type="button"
                                className="text-primary font-medium underline underline-offset-4 disabled:opacity-50"
                                onClick={() => onSelect(record.year)}
                                disabled={disabled}
                            >
                                {record.year}
                            </button>
                            <p className="text-muted-foreground mt-1 text-sm">
                                Nacional:{' '}
                                {record.national_ranking ?? 'Sin registrar'} ·
                                Internacional:{' '}
                                {record.international_ranking ??
                                    'Sin registrar'}
                            </p>
                            {record.achievements && (
                                <p className="mt-2 text-sm whitespace-pre-wrap">
                                    {record.achievements}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-muted-foreground text-sm">
                    Todavía no hay registros anuales.
                </p>
            )}
        </RecordSection>
    );
}
