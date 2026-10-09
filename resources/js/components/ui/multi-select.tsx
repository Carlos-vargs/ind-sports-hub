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
import { ChevronDown } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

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
}) {
    const [search, setSearch] = useState('');
    const selectedNames = value
        .map((key) => options[key])
        .filter(Boolean)
        .join(', ');
    const filteredOptions = Object.entries(options).filter(([, name]) =>
        name.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')),
    );
    function navigateOptions(event: KeyboardEvent<HTMLDivElement>) {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key))
            return;
        const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
                '[role="checkbox"]',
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
        <Popover onOpenChange={() => setSearch('')}>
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
                        {selectedNames || placeholder}
                    </span>
                    <ChevronDown className="text-muted-foreground size-4" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className={cn(
                    selectContentClassName,
                    'w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] p-1',
                )}
                onKeyDown={navigateOptions}
            >
                <div className="border-b p-1 pb-2">
                    <Input
                        aria-label={searchLabel}
                        placeholder={`${searchLabel}…`}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <div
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
                                disabled={disabled}
                                onCheckedChange={(checked) =>
                                    onChange(
                                        checked === true
                                            ? [...value, key]
                                            : value.filter((v) => v !== key),
                                    )
                                }
                            />
                            <span className="min-w-0 break-words">{name}</span>
                        </label>
                    ))}
                    {!filteredOptions.length && (
                        <p className="text-muted-foreground p-2 text-sm">
                            {emptyMessage}
                        </p>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
