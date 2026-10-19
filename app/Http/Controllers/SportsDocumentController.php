<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompetitionDocumentRequest;
use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\SportsDocument;
use App\Services\SportsDocuments;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SportsDocumentController extends Controller
{
    public function federation(Federation $federation, SportsDocument $document): StreamedResponse
    {
        abort_unless($document->documentable_type === Federation::class && $document->documentable_id === $federation->id, 404);

        return $this->download($document);
    }

    public function athlete(Federation $federation, Athlete $athlete, SportsDocument $document): StreamedResponse
    {
        abort_unless($athlete->federation_id === $federation->id && $document->documentable_type === Athlete::class && $document->documentable_id === $athlete->id, 404);

        return $this->download($document);
    }

    private function download(SportsDocument $document): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($document->path), 404);

        return Storage::disk('local')->download($document->path, $document->original_name, [
            'Content-Type' => $document->mime_type,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function storeCompetition(CompetitionDocumentRequest $request, Competition $competition): RedirectResponse
    {
        app(SportsDocuments::class)->attach($competition, $request->file('document'), $request->user()->id);

        return to_route('competitions.show', ['competition' => $competition, 'tab' => 'documents'])->with('status', 'competition-document-uploaded');
    }

    public function competition(Competition $competition, SportsDocument $document): StreamedResponse
    {
        abort_unless(request()->user()->can('competitions.update') || request()->user()->can('competitions.documents.view'), 403);
        abort_unless($document->documentable_type === Competition::class && $document->documentable_id === $competition->id, 404);

        return $this->download($document);
    }
}
