import { cn } from '@/lib/utils';
import { Popover as Primitive } from 'radix-ui';
import * as React from 'react';

export const Popover = Primitive.Root;
export const PopoverTrigger = Primitive.Trigger;
export function PopoverContent({
    className,
    align = 'start',
    sideOffset = 4,
    ...props
}: React.ComponentProps<typeof Primitive.Content>) {
    return (
        <Primitive.Portal>
            <Primitive.Content
                align={align}
                sideOffset={sideOffset}
                className={cn(
                    'bg-popover text-popover-foreground z-50 rounded-lg border p-4 shadow-md outline-none',
                    className,
                )}
                {...props}
            />
        </Primitive.Portal>
    );
}
