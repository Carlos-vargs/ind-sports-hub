// Fictional component preview, served only by the local Vite harness.
import { createRoot } from 'react-dom/client';
import '../../resources/css/app.css';
import AnnualReportCharts from '../../resources/js/Pages/Federations/annual-report-charts';
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle('dark', params.has('dark'));
const empty = params.has('empty');
const single = params.has('single');
createRoot(document.getElementById('root')!).render(
    <main className="bg-background text-foreground min-h-screen p-4">
        <AnnualReportCharts
            totalAthletes={empty ? 0 : 10}
            activeAthletes={empty ? 0 : single ? 10 : 5}
            inactiveAthletes={empty || single ? 0 : 3}
            unknownStatus={empty || single ? 0 : 2}
            medals={{
                gold_medals: empty ? 0 : 3,
                silver_medals: 0,
                bronze_medals: empty ? 0 : 2,
                total: empty ? 0 : 5,
                records_with_unknown_medals: 1,
            }}
        />
    </main>,
);
