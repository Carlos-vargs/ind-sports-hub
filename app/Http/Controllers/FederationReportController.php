<?php

namespace App\Http\Controllers;

use App\Models\Federation;
use App\Models\SportsHistoryImport;
use App\Services\AnnualReportPdfCharts;
use App\Services\FederationAnnualReport;
use App\Services\FederationAnnualReportExport;
use App\Services\ReportBranding;
use App\Services\SportsHistoryExcel;
use App\Support\DateLimits;
use App\Support\InstitutionalDate;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class FederationReportController extends Controller
{
    public function index(Request $request)
    {
        $canFilterFederation = $request->user()->can('reports.view-all');
        $options = Federation::query()->when(! $canFilterFederation,
            fn ($query) => $query->whereIn('id', $request->user()->federations()->select('federations.id')))
            ->orderBy('name')->get(['id', 'name', 'acronym']);
        $currentYear = InstitutionalDate::today()->year;
        $rules = ['year' => ['nullable', 'integer', DateLimits::yearRange()]];
        if ($canFilterFederation) {
            $rules['federation_id'] = ['nullable', 'integer', Rule::in($options->pluck('id')->all())];
        }
        $filters = $request->validate($rules);
        $year = (int) ($filters['year'] ?? $currentYear);
        $selectedFederationId = isset($filters['federation_id']) ? (int) $filters['federation_id'] : null;

        return Inertia::render('Federations/Reports', [
            'federations' => $selectedFederationId ? $options->where('id', $selectedFederationId)->values() : $options,
            'federationOptions' => $canFilterFederation ? $options : [],
            'canFilterFederation' => $canFilterFederation,
            'selectedFederationId' => $selectedFederationId,
            'year' => $year,
            'currentYear' => $currentYear,
        ]);
    }

    public function show(Request $request, Federation $federation, FederationAnnualReport $reports)
    {
        $report = $this->report($request, $federation, $reports);

        return Inertia::render('Federations/AnnualReport', [
            'federation' => $federation->only(['id', 'name', 'acronym']), 'report' => $report,
            'currentYear' => InstitutionalDate::today()->year,
            'canImport' => $request->user()->can('sports-history.import') && ($request->user()->can('sports-history.import-all') || $request->user()->federations()->whereKey($federation->id)->exists()),
            'canViewBudget' => $request->user()->can('budget.view-all') || ($request->user()->can('budget.view') && $request->user()->federations()->whereKey($federation->id)->exists()),
        ]);
    }

    public function excel(Request $request, Federation $federation, FederationAnnualReport $reports, FederationAnnualReportExport $exports, SportsHistoryExcel $excel)
    {
        $report = $this->report($request, $federation, $reports);
        $book = $exports->excel($federation, $report);

        return response()->streamDownload(fn () => $excel->write($book, 'php://output'),
            'informe-anual-'.Str::slug($federation->acronym).'-'.$report['year'].'.xlsx', [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Cache-Control' => 'private, no-store',
            ]);
    }

    public function pdf(Request $request, Federation $federation, FederationAnnualReport $reports, FederationAnnualReportExport $exports)
    {
        $report = $this->report($request, $federation, $reports);
        $options = new Options;
        $options->set('isRemoteEnabled', false);
        $options->set('isPhpEnabled', false);
        $options->set('isJavascriptEnabled', false);
        $options->set('defaultFont', 'DejaVu Sans');
        $options->set('defaultMediaType', 'print');
        $pdf = new Dompdf($options);
        $pdf->loadHtml(view('federations.annual-report', [
            'federation' => $federation, 'report' => $report,
            'summary' => $exports->summary($report), 'notes' => $exports->notes($report), 'legacy' => $exports->legacy($report),
            'brandImages' => app(ReportBranding::class)->images($federation),
            'charts' => app(AnnualReportPdfCharts::class)->build($report),
        ])->render(), 'UTF-8');
        $pdf->setPaper('A4');
        $pdf->render();

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="informe-anual-'.Str::slug($federation->acronym).'-'.$report['year'].'.pdf"',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function report(Request $request, Federation $federation, FederationAnnualReport $reports): array
    {
        abort_unless($request->user()->can('reports.view-all') || $request->user()->federations()->whereKey($federation->id)->exists(), 403);
        $year = (int) ($request->validate(['year' => ['nullable', 'integer', DateLimits::yearRange()]])['year'] ?? InstitutionalDate::today()->year);

        return $reports->build($federation, $year);
    }

    public function template(Request $request, Federation $federation, SportsHistoryExcel $excel)
    {
        $this->authorizeImport($request, $federation);
        $path = tempnam(sys_get_temp_dir(), 'ind-history-');
        try {
            $excel->write($excel->template($federation), $path);
        } catch (\Throwable $exception) {
            @unlink($path);
            throw $exception;
        }

        return response()->download($path, 'historial-'.$federation->acronym.'.xlsx', [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Cache-Control' => 'private, no-store',
        ])->deleteFileAfterSend();
    }

    public function preview(Request $request, Federation $federation, SportsHistoryExcel $excel)
    {
        $this->authorizeImport($request, $federation);
        $request->validate(['file' => ['required', 'file', 'mimes:xlsx', 'extensions:xlsx', 'max:10240']]);
        $payload = $excel->read($request->file('file')->getRealPath(), $federation);
        $import = SportsHistoryImport::create([
            'id' => (string) Str::uuid(), 'federation_id' => $federation->id, 'uploaded_by' => $request->user()->id,
            'filename' => mb_substr(basename($request->file('file')->getClientOriginalName()), 0, 255),
            'payload' => $payload, 'expires_at' => now()->addHour(),
        ]);

        return to_route('federations.history.show', [$federation, $import]);
    }

    public function importPreview(Request $request, Federation $federation, SportsHistoryImport $import)
    {
        $this->authorizeImport($request, $federation);
        abort_unless($import->federation_id === $federation->id && $import->uploaded_by === $request->user()->id, 404);

        return Inertia::render('Federations/HistoryPreview', ['federation' => $federation->only(['id', 'name', 'acronym']),
            'import' => $import->only(['id', 'filename', 'status', 'expires_at', 'confirmed_at', 'payload'])]);
    }

    public function confirm(Request $request, Federation $federation, SportsHistoryImport $import, SportsHistoryExcel $excel)
    {
        $this->authorizeImport($request, $federation);
        abort_unless($import->federation_id === $federation->id && $import->uploaded_by === $request->user()->id, 404);
        $excel->confirm($import, $federation);

        return to_route('federations.history.show', [$federation, $import])->with('status', 'history-imported');
    }

    private function authorizeImport(Request $request, Federation $federation): void
    {
        abort_unless($request->user()->can('sports-history.import-all') || $request->user()->federations()->whereKey($federation->id)->exists(), 403);
    }
}
