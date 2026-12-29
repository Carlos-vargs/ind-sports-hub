<?php

use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Services\CompetitionRecords;
use App\Services\SportsDocuments;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function attachmentEvent(): Competition
{
    return Competition::create(competitionData(Federation::factory()->create()));
}

test('activity attachments append without classification even with repeated names and preserve legacy files', function () {
    Storage::fake('local');
    $event = attachmentEvent();
    $user = competitionUser();
    app(SportsDocuments::class)->save(fn () => $event, ['photograph' => UploadedFile::fake()->image('original.jpg')], $user->id);
    $legacy = $event->documents()->firstOrFail();
    $this->actingAs($user);
    foreach (range(1, 2) as $unused) {
        $this->post(route('competitions.documents.store', $event), ['document' => UploadedFile::fake()->create('adjunto.pdf', 20, 'application/pdf')])
            ->assertSessionHasNoErrors()->assertRedirect(route('competitions.show', ['competition' => $event, 'tab' => 'documents']));
    }
    $documents = $event->documents()->orderBy('id')->get();
    expect($documents)->toHaveCount(3)->and($documents->skip(1)->pluck('type')->all())->toBe([null, null])
        ->and($documents->skip(1)->pluck('original_name')->all())->toBe(['adjunto.pdf', 'adjunto.pdf'])
        ->and($documents->pluck('path')->unique())->toHaveCount(3)
        ->and($event->changes()->where('action', 'document-uploaded')->count())->toBe(2);
    Storage::disk('local')->assertExists($legacy->path);
    foreach ($documents as $document) {
        Storage::disk('local')->assertExists($document->path);
        $this->get(route('competitions.documents.show', [$event, $document]))->assertDownload($document->original_name)
            ->assertHeader('X-Content-Type-Options', 'nosniff')->assertHeader('Cache-Control', 'no-store, private');
    }
    $this->get(route('competitions.show', $event))->assertInertia(fn ($page) => $page->has('documents', 3)
        ->where('documents.1.type', null)->where('documents.1.name', 'adjunto.pdf')->missing('documents.1.path')->missing('documentTypes'));
    $this->get(route('competitions.edit', $event))->assertInertia(fn ($page) => $page->missing('documents')->missing('documentTypes'));
    $this->get(route('competitions.create'))->assertInertia(fn ($page) => $page->missing('documents')->missing('documentTypes'));
});

test('activity uploads accept the configured image formats', function ($extension) {
    Storage::fake('local');
    $event = attachmentEvent();
    $this->actingAs(competitionUser())->post(route('competitions.documents.store', $event), [
        'document' => UploadedFile::fake()->image('evidencia.'.$extension),
    ])->assertSessionHasNoErrors();
    expect($event->documents()->firstOrFail()->type)->toBeNull();
})->with(['jpg', 'jpeg', 'png', 'webp']);

test('activity uploads reject missing invalid disguised and oversized files', function () {
    Storage::fake('local');
    $event = attachmentEvent();
    $this->actingAs(competitionUser());
    foreach ([null, 'texto', UploadedFile::fake()->create('texto.pdf', 1, 'text/html'),
        UploadedFile::fake()->create('archivo.txt', 1, 'application/pdf'),
        UploadedFile::fake()->create('grande.pdf', 10241, 'application/pdf'),
        UploadedFile::fake()->create('documento.docx', 1, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')] as $file) {
        $this->post(route('competitions.documents.store', $event), ['document' => $file])->assertSessionHasErrors('document');
    }
    expect($event->documents()->count())->toBe(0)->and(Storage::disk('local')->allFiles())->toBe([]);
});

test('activity attachments enforce authentication permissions federation boundaries and availability', function () {
    Storage::fake('local');
    $event = attachmentEvent();
    $url = route('competitions.documents.store', $event);
    $file = fn () => ['document' => UploadedFile::fake()->image('foto.jpg')];
    $this->post($url, $file())->assertRedirect('/login');
    $this->actingAs(competitionUser(['competitions.view', 'competitions.documents.view']))->post($url, $file())->assertForbidden();
    $foreign = competitionUser(['competitions.update']);
    $foreign->revokePermissionTo('federations.access-all');
    $foreign->federations()->attach(Federation::factory()->create());
    $this->actingAs($foreign)->post($url, $file())->assertForbidden();
    $this->actingAs(competitionUser(['competitions.view', 'competitions.update']))->post($url, $file())->assertSessionHasNoErrors();
    $document = $event->documents()->firstOrFail();
    $other = attachmentEvent();
    $this->get(route('competitions.documents.show', [$other, $document]))->assertNotFound();
    $this->actingAs($foreign)->get(route('competitions.documents.show', [$event, $document]))->assertForbidden();
    $this->actingAs(competitionUser(['competitions.view', 'competitions.documents.view']));
    $this->get(route('competitions.show', $event))->assertInertia(fn ($page) => $page->where('canUpdate', false)->has('documents', 1));
    $this->get(route('competitions.documents.show', [$event, $document]))->assertDownload('foto.jpg');
    $this->actingAs(competitionUser(['competitions.view']));
    $this->get(route('competitions.show', $event))->assertInertia(fn ($page) => $page->has('documents', 0)->has('changes', 0));
    $this->actingAs(competitionUser());
    config(['availability.calendar.state' => 'disabled']);
    $this->post($url, $file())->assertForbidden();
    expect($event->documents()->count())->toBe(1);
});

test('failed attachment auditing rolls back the new file without touching existing files', function () {
    Storage::fake('local');
    $event = attachmentEvent();
    $user = competitionUser();
    $existing = app(SportsDocuments::class)->attach($event, UploadedFile::fake()->image('original.png'), $user->id);
    $this->partialMock(CompetitionRecords::class)->shouldReceive('audit')->once()->andThrow(new RuntimeException('Audit failed'));
    expect(fn () => app(SportsDocuments::class)->attach($event, UploadedFile::fake()->image('nuevo.png'), $user->id))
        ->toThrow(RuntimeException::class, 'Audit failed');
    expect($event->documents()->count())->toBe(1)->and(Storage::disk('local')->allFiles())->toBe([$existing->path])
        ->and($event->changes()->count())->toBe(1);
});

test('classified documents retain their owner and type uniqueness', function () {
    Storage::fake('local');
    $event = attachmentEvent();
    $user = User::factory()->create();
    app(SportsDocuments::class)->save(fn () => $event, ['photograph' => UploadedFile::fake()->image('original.png')], $user->id);
    $original = $event->documents()->firstOrFail();
    expect(fn () => $event->documents()->create($original->only(['type', 'original_name', 'path', 'mime_type', 'size'])))
        ->toThrow(QueryException::class);
});
