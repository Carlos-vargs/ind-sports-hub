<?php

namespace App\Services;

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\SportsDocument;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class SportsDocuments
{
    /** Persist the record and attachments atomically; discard newly staged files on failure. */
    public function save(Closure $persist, array $files, int $userId): Model
    {
        $newPaths = [];
        $oldPaths = [];
        try {
            $owner = DB::transaction(function () use ($persist, $files, $userId, &$newPaths, &$oldPaths) {
                $owner = $persist();
                foreach ($files as $type => $file) {
                    if (! $file instanceof UploadedFile) {
                        continue;
                    }
                    $old = $owner->documents()->where('type', $type)->first();
                    $path = $file->store('sports-documents', ['disk' => 'local', 'visibility' => 'private']);
                    if (! is_string($path)) {
                        throw new RuntimeException('No se pudo guardar el documento.');
                    }
                    $newPaths[] = $path;
                    $owner->documents()->updateOrCreate(['type' => $type], [
                        'original_name' => mb_substr(basename($file->getClientOriginalName()), 0, 255),
                        'path' => $path,
                        'mime_type' => $file->getMimeType(),
                        'size' => $file->getSize(),
                        'uploaded_by' => $userId,
                    ]);
                    if ($old) {
                        $oldPaths[] = $old->path;
                    }
                }

                return $owner;
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($newPaths);
            throw $exception;
        }
        Storage::disk('local')->delete($oldPaths);

        return $owner;
    }

    /** Append an activity attachment and its audit entry without replacing existing files. */
    public function attach(Competition $competition, UploadedFile $file, int $userId): SportsDocument
    {
        $path = $file->store('sports-documents', ['disk' => 'local', 'visibility' => 'private']);
        if (! is_string($path)) {
            throw new RuntimeException('No se pudo guardar el documento.');
        }
        try {
            return DB::transaction(function () use ($competition, $file, $path, $userId) {
                $document = $competition->documents()->create([
                    'type' => null,
                    'original_name' => mb_substr(basename($file->getClientOriginalName()), 0, 255),
                    'path' => $path,
                    'mime_type' => $file->getMimeType(),
                    'size' => $file->getSize(),
                    'uploaded_by' => $userId,
                ]);
                app(CompetitionRecords::class)->audit($competition, $userId, 'document-uploaded', null,
                    $document->only(['id', 'original_name', 'mime_type', 'size']));

                return $document;
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }
    }

    public function payload(Model $owner): array
    {
        return $owner->documents->map(fn (SportsDocument $doc): array => [
            'id' => $doc->id,
            'type' => $doc->type,
            'name' => $doc->original_name,
            'size' => $doc->size,
            'mime_type' => $doc->mime_type,
            'url' => match (true) {
                $owner instanceof Athlete => route('federations.athletes.documents.show', [$owner->federation_id, $owner->id, $doc->id]),
                $owner instanceof Competition => route('competitions.documents.show', [$owner->id, $doc->id]),
                default => route('federations.documents.show', [$owner->id, $doc->id]),
            },
        ])->all();
    }
}
