import { DateLimitsProvider } from '../../resources/js/components/date-limits';
// Synthetic component fixture served only by Vite; no application route or real data.
import { format } from 'date-fns';
import { useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { createRoot } from 'react-dom/client';
import '../../resources/css/app.css';
import { Button } from '../../resources/js/components/ui/button';
import { Calendar } from '../../resources/js/components/ui/calendar';
import { DatePicker } from '../../resources/js/components/ui/date-picker';
import {
    DateRangePicker,
    type DateRangeValue,
} from '../../resources/js/components/ui/date-range-picker';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '../../resources/js/components/ui/dialog';
import { YearPicker } from '../../resources/js/components/ui/year-picker';

const month = new Date(2026, 9, 1);
const params = new URLSearchParams(location.search);

function Fixture() {
    const [date, setDate] = useState<Date>();
    const [range, setRange] = useState<DateRange>();
    const [single, setSingle] = useState('2026-10-18');
    const [period, setPeriod] = useState<DateRangeValue>({
        from: params.get('from') ?? '',
        to: params.get('to') ?? '',
    });
    const [year, setYear] = useState(params.get('year') ?? '2026');
    const [birth, setBirth] = useState(params.get('birth') ?? '1946-01-01');
    const [planned, setPlanned] = useState('2028-12-31');
    return (
        <main
            style={{ padding: 16, display: 'flex', flexWrap: 'wrap', gap: 24 }}
        >
            <section aria-label="Estándar">
                <h2>Calendar-01</h2>
                <Calendar
                    mode="single"
                    captionLayout="label"
                    navigationPosition="around"
                    defaultMonth={month}
                    selected={date}
                    onSelect={setDate}
                />
            </section>
            <section aria-label="Mes y año">
                <h2>Calendar-05 + 10</h2>
                <Calendar
                    mode="single"
                    defaultMonth={month}
                    selected={date}
                    onSelect={setDate}
                />
            </section>
            <section aria-label="Rango">
                <h2>Calendar-09</h2>
                <Calendar
                    mode="range"
                    defaultMonth={month}
                    selected={range}
                    onSelect={setRange}
                />
                <output data-testid="range">
                    {JSON.stringify(
                        range
                            ? {
                                  from:
                                      range.from &&
                                      format(range.from, 'yyyy-MM-dd'),
                                  to:
                                      range.to &&
                                      format(range.to, 'yyyy-MM-dd'),
                              }
                            : {},
                    )}
                </output>
            </section>
            <section aria-label="Sin fines de semana">
                <h2>Calendar-06</h2>
                <Calendar
                    mode="range"
                    defaultMonth={month}
                    selected={range}
                    onSelect={setRange}
                    disableWeekends
                    disabled={[new Date(2026, 9, 21)]}
                />
            </section>
            <section
                aria-label="Campos"
                style={{ width: 320, maxWidth: '100%' }}
            >
                <DatePicker
                    id="date"
                    label="Fecha"
                    value={single}
                    onChange={setSingle}
                />
                <output data-testid="single">{single}</output>
                <DateRangePicker
                    id="period"
                    label="Período"
                    optional
                    value={period}
                    onChange={setPeriod}
                    errors={
                        params.has('errors')
                            ? {
                                  from: 'Error de ingreso',
                                  to: 'Error de salida',
                              }
                            : undefined
                    }
                    disabled={params.has('disabled')}
                />
                <output data-testid="period">{JSON.stringify(period)}</output>
                <YearPicker
                    id="year"
                    label="Año"
                    value={year}
                    onChange={setYear}
                    maxYear={2026}
                />
                <output data-testid="year">{year}</output>
                <DatePicker
                    id="birth"
                    label="Nacimiento"
                    dateProfile="birth"
                    value={birth}
                    onChange={setBirth}
                />
                <output data-testid="birth">{birth}</output>
                <DatePicker
                    id="planned"
                    label="Planificación"
                    dateProfile="planning"
                    value={planned}
                    onChange={setPlanned}
                />
                <output data-testid="planned">{planned}</output>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button>Abrir modal</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogTitle>Fechas de membresía</DialogTitle>
                        <DialogDescription>
                            Prueba de foco con datos ficticios.
                        </DialogDescription>
                        <DateRangePicker
                            id="modal-period"
                            label="Período en modal"
                            optional
                            value={period}
                            onChange={setPeriod}
                        />
                    </DialogContent>
                </Dialog>
            </section>
        </main>
    );
}

createRoot(document.getElementById('root')!).render(
    <DateLimitsProvider
        value={{
            history: { minDate: '2016-01-01', maxDate: '2026-12-31' },
            birth: { minDate: '1946-01-01', maxDate: '2026-10-18' },
            planning: { minDate: '2016-01-01', maxDate: '2028-12-31' },
        }}
    >
        <Fixture />
    </DateLimitsProvider>,
);
