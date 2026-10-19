<?php

namespace App\Http\Controllers;

use App\Models\Federation;
use App\Services\FederationCalendarExport;
use App\Services\ReportBranding;
use App\Services\SportsHistoryExcel;
use App\Support\DateLimits;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CalendarExportController extends Controller
{
    private function report(Request $request, Federation $federation, FederationCalendarExport $export): array
    {
        $data = $request->validate([
            'year' => ['nullable', 'integer', DateLimits::yearRange('planning')],
            'month' => ['nullable', 'integer', 'between:1,12'],
            'q' => ['nullable', 'string', 'max:255'],
            'include' => ['nullable', 'array', 'max:3'],
            'include.*' => ['string', 'distinct', Rule::in(['participants', 'results', 'expenses'])],
        ]);
        $includes = $data['include'] ?? [];
        abort_if(in_array('expenses', $includes, true) && ! $request->user()->can('competition-expenses.view'), 403);

        return $export->build($federation, (int) ($data['year'] ?? now()->year), isset($data['month']) ? (int) $data['month'] : null, $includes, $data['q'] ?? null);
    }

    public function excel(Request $request, Federation $federation, FederationCalendarExport $export, SportsHistoryExcel $writer)
    {
        $report = $this->report($request, $federation, $export);
        $book = $export->excel($federation, $report);

        return response()->streamDownload(fn () => $writer->write($book, 'php://output'), 'calendario-'.Str::slug($federation->acronym).'-'.$report['year'].'.xlsx',
            ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Cache-Control' => 'private, no-store']);
    }

    public function pdf(Request $request, Federation $federation, FederationCalendarExport $export)
    {
        $report = $this->report($request, $federation, $export);
        $options = new Options(['isRemoteEnabled' => false, 'isPhpEnabled' => false, 'isJavascriptEnabled' => false, 'defaultFont' => 'DejaVu Sans']);
        $pdf = new Dompdf($options);
        $pdf->loadHtml(view('federations.calendar', ['report' => $report, 'federation' => $federation, 'brandImages' => app(ReportBranding::class)->images($federation)])->render(), 'UTF-8');
        $pdf->setPaper('A4', 'landscape');
        $pdf->render();

        return response($pdf->output(), 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="calendario-'.Str::slug($federation->acronym).'-'.$report['year'].'.pdf"', 'Cache-Control' => 'private, no-store']);
    }
}
