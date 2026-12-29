import InputError from '@/Components/InputError';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { fieldLabel } from '@/lib/field-label';
import { useId } from 'react';

export default function ChoiceField({
    label,
    value,
    options,
    onChange,
    error,
    disabled,
    optional = false,
    labelOptional = false,
    emptyLabel,
}: {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    error?: string;
    disabled?: boolean;
    optional?: boolean;
    labelOptional?: boolean;
    emptyLabel?: string;
}) {
    const id = useId();
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={id}>{fieldLabel(label, labelOptional)}</Label>
            <Select
                value={value || '__empty'}
                onValueChange={(v) => onChange(v === '__empty' ? '' : v)}
                disabled={disabled}
            >
                <SelectTrigger
                    id={id}
                    className="w-full"
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                >
                    <SelectValue placeholder="Selecciona una opción" />
                </SelectTrigger>
                <SelectContent position="popper" align="start">
                    <SelectItem value="__empty" disabled={!optional}>
                        {emptyLabel ??
                            (optional
                                ? 'Sin registrar'
                                : 'Selecciona una opción')}
                    </SelectItem>
                    {options.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <InputError id={`${id}-error`} message={error} />
        </div>
    );
}
export const namedOptions = (items: { id: number; name: string }[]) =>
    items.map((x) => ({ value: String(x.id), label: x.name }));
export const dictionaryOptions = (items: Record<string, string>) =>
    Object.entries(items).map(([value, label]) => ({ value, label }));
