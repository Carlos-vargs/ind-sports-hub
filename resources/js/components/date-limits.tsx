import { createContext, useContext } from 'react';

export type DateProfile = 'history' | 'birth' | 'planning';
export type DateBounds = { minDate: string; maxDate: string };
export type DateLimits = Record<DateProfile, DateBounds>;

const DateLimitsContext = createContext<DateLimits | undefined>(undefined);
export const DateLimitsProvider = DateLimitsContext.Provider;

export function useDateLimits(profile: DateProfile = 'history'): DateBounds {
    const limits = useContext(DateLimitsContext);
    if (!limits)
        throw new Error(
            'Date limits must be provided by Laravel or a test fixture.',
        );
    return limits[profile];
}

export function clampDate(date: Date, min: Date, max: Date): Date {
    return date < min ? min : date > max ? max : date;
}
