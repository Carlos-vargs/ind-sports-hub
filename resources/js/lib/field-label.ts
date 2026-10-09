/** Keep optionality explicit; selector clearing and validation are separate concerns. */
export function fieldLabel(label: string, optional: boolean): string {
    const name = label.replace(/\s*\(opcional\)\s*$/i, '').trim();
    return optional ? `${name} (opcional)` : name;
}
