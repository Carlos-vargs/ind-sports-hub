type NumericValue = string | number | bigint | null | undefined;
const integers = new Intl.NumberFormat('es-NI', { maximumFractionDigits: 0 });

/** Format decimal strings without converting their significant digits to Number. */
function decimal(value: NumericValue, digits: number, fixed: boolean): string {
    if (value === null || value === undefined || value === '') return '—';
    const raw = String(value);
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(raw);
    if (!match) return raw;
    const fraction = match[3] ?? '';
    const scale = 10n ** BigInt(digits);
    let scaled =
        BigInt(match[2]) * scale +
        BigInt(fraction.slice(0, digits).padEnd(digits, '0') || '0');
    if (Number(fraction[digits] ?? '0') >= 5) scaled += 1n;
    const whole = integers.format(scaled / scale);
    const tail = (scaled % scale).toString().padStart(digits, '0');
    const trimmed = fixed ? tail : tail.replace(/0+$/, '');
    return `${match[1] && scaled !== 0n ? '-' : ''}${whole}${trimmed ? `.${trimmed}` : ''}`;
}

export function formatCount(value: NumericValue): string {
    if (value === null || value === undefined || value === '') return '—';
    const raw = String(value);
    return /^-?\d+$/.test(raw) ? integers.format(BigInt(raw)) : raw;
}

export function formatAmount(value: NumericValue): string {
    return decimal(value, 2, true);
}

export function formatMark(value: NumericValue): string {
    return decimal(value, 4, false);
}
