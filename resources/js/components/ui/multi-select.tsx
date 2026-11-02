import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    selectContentClassName,
    selectItemClassName,
    selectTriggerClassName,
} from '@/components/ui/select-styles';
import { cn } from 'cn';
import { ChevronDown, X } from 'lucide-react';
import { useState, type KeyboardEvent, type ReactNode } from 'react';

export function MultiSelect({
    id,
    label,
    options,
    value,
    onChange,
    disabled,
    placeholder = 'Seleccionar bancos',
    searchLabel = 'Buscar banco',
    emptyMessage = 'No se encontraron bancos.',
    searchValue,
    onSearchChange,
    selectedLabels,
    showTags = false,
    disabledOptions = [],
    loading = false,
    status,
    footer,
}: {
    id: string;
    label: string;
    options: Record<string, string>;
    value: string[];
    onChange: (value: string[]) => void;
    disabled?: boolean;
    placeholder?: string;
    searchLabel?: string;
    emptyMessage?: string;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    selectedLabels?: Record<string, string>;
    showTags?: boolean;
    disabledOptions?: string[];
    loading?: boolean;
    status?: ReactNode;
    footer?: ReactNode;
}) {
    const [search, setSearch] = useState('');
    const selectedNames = value
        .map((key) => selectedLabels?.[key] ?? options[key])
        .filter(Boolean)
        .join(', ');
    const filteredOptions = Object.entries(options).filter(
        ([, name]) =>
            onSearchChange ||
            name
                .toLocaleLowerCase('es')
                .includes(search.toLocaleLowerCase('es')),
    );
    function navigateOptions(event: KeyboardEvent<HTMLDivElement>) {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key))
            return;
        const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
                '[role="checkbox"]:not([disabled])',
            ),
        );
        if (!items.length) return;
        if (
            event.target instanceof HTMLInputElement &&
            ['Home', 'End'].includes(event.key)
        )
            return;
        event.preventDefault();
        const current = items.indexOf(
            document.activeElement as HTMLButtonElement,
        );
        const next =
            event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? items.length - 1
                  : event.key === 'ArrowDown'
                    ? (current + 1) % items.length
                    : current < 0
                      ? items.length - 1
                      : (current - 1 + items.length) % items.length;
        items[next].focus();
    }
    return (
        <div className={showTags ? 'space-y-2' : undefined}>
            <Popover
                onOpenChange={() => {
                    if (!onSearchChange) setSearch('');
                }}
            >
                <PopoverTrigger asChild>
                    <button
                        id={id}
                        type="button"
                        disabled={disabled}
                        aria-label={label}
                        className={selectTriggerClassName}
                    >
                        <span
                            className={cn(
                                'min-w-0 truncate',
                                !selectedNames && 'text-muted-foreground',
                            )}
                            title={selectedNames || undefined}
                        >
                            {showTags
                                ? value.length
                                    ? `${value.length} seleccionados`
                                    : placeholder
                                : selectedNames || placeholder}
                        </span>
                        <ChevronDown className="text-muted-foreground size-4" />
                    </button>
                </PopoverTrigger>
                <PopoverContent
                    align="start"
                    className={cn(
                        selectContentClassName,
                        'max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] overflow-y-auto p-1',
                    )}
                    onKeyDown={navigateOptions}
                >
                    <div className="border-b p-1 pb-2">
                        <Input
                            aria-label={searchLabel}
                            placeholder={`${searchLabel}…`}
                            value={searchValue ?? search}
                            onChange={(event) =>
                                (onSearchChange ?? setSearch)(
                                    event.target.value,
                                )
                            }
                        />
                    </div>
                    {status}
                    <div
                        aria-busy={loading}
                        role="group"
                        aria-label={label}
                        className="max-h-64 overflow-y-auto pt-1"
                    >
                        {filteredOptions.map(([key, name]) => (
                            <label
                                key={key}
                                htmlFor={`${id}-option-${key}`}
                                className={cn(
                                    selectItemClassName,
                                    'cursor-pointer gap-2 pr-2',
                                )}
                            >
                                <Checkbox
                                    id={`${id}-option-${key}`}
                                    checked={value.includes(key)}
                                    disabled={
                                        disabled ||
                                        loading ||
                                        disabledOptions.includes(key)
                                    }
                                    aria-label={name}
                                    onCheckedChange={(checked) =>
                                        onChange(
                                            checked === true
                                                ? [...value, key]
                                                : value.filter(
                                                      (v) => v !== key,
                                                  ),
                                        )
                                    }
                                />
                                <span className="min-w-0 break-words">
                                    {name}
                                </span>
                            </label>
                        ))}
                        {!loading && !status && !filteredOptions.length && (
                            <p className="text-muted-foreground p-2 text-sm">
                                {emptyMessage}
                            </p>
                        )}
                    </div>
                    {footer}
                </PopoverContent>
            </Popover>
            {showTags && value.length > 0 && (
                <ul
                    aria-label={`${label} seleccionados`}
                    className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto"
                >
                    {value.map((key) => {
                        const name =
                            selectedLabels?.[key] ?? options[key] ?? key;
                        return (
                            <li
                                key={key}
                                className="bg-secondary text-secondary-foreground flex max-w-full items-center gap-1 rounded-md border py-0.5 pl-2 text-sm"
                            >
                                <span className="min-w-0 truncate" title={name}>
                                    {name}
                                </span>
                                <button
                                    type="button"
                                    aria-label={`Quitar ${name}`}
                                    disabled={disabled}
                                    className="hover:bg-muted focus-visible:ring-ring flex size-9 shrink-0 items-center justify-center rounded-sm outline-none focus-visible:ring-2 disabled:opacity-50"
                                    onClick={(event) => {
                                        const tag =
                                            event.currentTarget.closest('li');
                                        const next = (
                                            tag?.nextElementSibling ??
                                            tag?.previousElementSibling
                                        )?.querySelector<HTMLButtonElement>(
                                            'button',
                                        );
                                        (
                                            next ?? document.getElementById(id)
                                        )?.focus();
                                        onChange(
                                            value.filter((v) => v !== key),
                                        );
                                    }}
                                >
                                    <X
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
