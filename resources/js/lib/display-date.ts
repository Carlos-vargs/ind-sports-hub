export function formatDate(value: string | null, empty = 'Por confirmar') {
    return value ? value.split('-').reverse().join('/') : empty;
}

const dateTime = new Intl.DateTimeFormat('es-NI', {
    timeZone: 'America/Managua',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
});
const instantDate = new Intl.DateTimeFormat('es-NI', {
    timeZone: 'America/Managua',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

export function formatDateTime(value: string) {
    return dateTime.format(new Date(value));
}

export function formatInstantDate(value: string) {
    return instantDate.format(new Date(value));
}
