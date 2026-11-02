<?php

namespace App\Http\Controllers;

use App\Models\Competition;
use App\Models\Federation;
use App\Services\FederationCalendarExport;
use App\Services\ReportBranding;
use App\Services\SportsHistoryExcel;
use App\Support\CalendarPeriod;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CalendarExportController extends Controller
{
    private function report(Request $request, Federation $federation, FederationCalendarExport $export): array
    {
        $period = CalendarPeriod::fromRequest($request);
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'string', Rule::in(array_keys(Competition::STATUSES))],
            'include' => ['nullable', 'array', 'max:1'],
            'include.*' => ['string', 'distinct', Rule::in(['participants', 'results', 'expenses'])],
        ], ['include.max' => 'Selecciona un solo tipo de reporte.']);
        $includes = $data['include'] ?? [];
        abort_if(in_array('expenses', $includes, true) && ! $request->user()->can('competition-expenses.view'), 403);

        return $export->build($federation, $period['from'], $period['to'], $includes, $data['q'] ?? null, $data['status'] ?? null);
    }

    public function excel(Request $request, Federation $federation, FederationCalendarExport $export, SportsHistoryExcel $writer)
    {
        $report = $this->report($request, $federation, $export);
        $book = $export->excel($federation, $report);

        return response()->streamDownload(fn () => $writer->write($book, 'php://output'), $this->filename($federation, $report).'.xlsx',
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

        return response($pdf->output(), 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="'.$this->filename($federation, $report).'.pdf"', 'Cache-Control' => 'private, no-store']);
    }

    private function filename(Federation $federation, array $report): string
    {
        $prefix = $report['type'] === 'calendar' ? 'calendario' : Str::slug($report['title']);

        return $prefix.'-'.Str::slug($federation->acronym).'-'.$report['from'].'-a-'.$report['to'];
    }
}
