<?php

use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AthleteController;
use App\Http\Controllers\AthletePerformanceController;
use App\Http\Controllers\AthleteSeasonController;
use App\Http\Controllers\BudgetAllocationController;
use App\Http\Controllers\CalendarExportController;
use App\Http\Controllers\CompetitionBudgetRequestController;
use App\Http\Controllers\CompetitionController;
use App\Http\Controllers\CompetitionExpenseController;
use App\Http\Controllers\CompetitionParticipationController;
use App\Http\Controllers\CompetitionRecordController;
use App\Http\Controllers\CompetitionTrialWorksheetController;
use App\Http\Controllers\CompetitionWorksheetController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FederationBankAccountsController;
use App\Http\Controllers\FederationCatalogController;
use App\Http\Controllers\FederationController;
use App\Http\Controllers\FederationReportController;
use App\Http\Controllers\NationalTeamController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SportsCategoryController;
use App\Http\Controllers\SportsDocumentController;
use App\Http\Middleware\EnsureFeatureAvailable;
use App\Http\Middleware\EnsureFederationAccess;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Inertia\Inertia;
use Spatie\Permission\Middleware\PermissionMiddleware;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/competitions/{competition}/trials/{trial}/worksheet', [CompetitionTrialWorksheetController::class, 'index'])->name('competitions.trials.worksheet.index');
    Route::patch('/competitions/{competition}/trials/{trial}/worksheet', [CompetitionTrialWorksheetController::class, 'update'])->name('competitions.trials.worksheet.update');
    Route::get('/competitions/{competition}/participants/{participant}/worksheet', [CompetitionWorksheetController::class, 'index'])->name('competitions.participants.worksheet.index');
    Route::patch('/competitions/{competition}/participants/{participant}/worksheet', [CompetitionWorksheetController::class, 'update'])->name('competitions.participants.worksheet.update');
    Route::get('/competitions/{competition}/participation/candidates', [CompetitionParticipationController::class, 'candidates'])->middleware('can:competitions.update')->name('competitions.participation.candidates');
    Route::get('/competitions/{competition}/participation/participants', [CompetitionParticipationController::class, 'participants'])->middleware('can:competitions.view')->name('competitions.participation.participants');
    Route::get('/competitions/{competition}/participation/people', [CompetitionParticipationController::class, 'people'])->middleware('can:competitions.update')->name('competitions.participation.people');
    Route::get('/competitions/{competition}/participation/trials', [CompetitionParticipationController::class, 'trials'])->middleware('can:competitions.view')->name('competitions.participation.trials');
    Route::get('/competitions/{competition}/participation/trials/{trial}', [CompetitionParticipationController::class, 'trial'])->middleware('can:competitions.view')->name('competitions.participation.trial');
    Route::get('/competitions/{competition}/participation/entries/{entry}', [CompetitionParticipationController::class, 'entry'])->middleware('can:competitions.view')->name('competitions.participation.entry');
    Route::post('/competitions/{competition}/participation', [CompetitionParticipationController::class, 'bulk'])->name('competitions.participation.store');
    Route::post('/federations/{federation}/catalog/categories', [FederationCatalogController::class, 'category'])->name('federations.catalog.categories.store');
    Route::patch('/federations/{federation}/catalog/categories/{categoryBase}', [FederationCatalogController::class, 'category'])->name('federations.catalog.categories.update');
    Route::post('/federations/{federation}/catalog/categories/{categoryBase}/types', [FederationCatalogController::class, 'type'])->name('federations.catalog.types.store');
    Route::patch('/federations/{federation}/catalog/categories/{categoryBase}/types/{categoryType}', [FederationCatalogController::class, 'type'])->name('federations.catalog.types.update');
    Route::post('/federations/{federation}/catalog/modalities', [FederationCatalogController::class, 'modality'])->name('federations.catalog.modalities.store');
    Route::patch('/federations/{federation}/catalog/modalities/{modality}', [FederationCatalogController::class, 'modality'])->name('federations.catalog.modalities.update');
    Route::get('/federations/{federation}/teams', [NationalTeamController::class, 'index'])->middleware('can:federations.view')->name('federations.teams.index');
    Route::post('/federations/{federation}/teams', [NationalTeamController::class, 'store'])->name('federations.teams.store');
    Route::patch('/federations/{federation}/teams/{team}', [NationalTeamController::class, 'update'])->name('federations.teams.update');
    Route::get('/federations/{federation}/teams/{team}/memberships', [NationalTeamController::class, 'members'])->middleware('can:federations.view')->name('federations.teams.memberships.index');
    Route::get('/federations/{federation}/teams/{team}/candidates', [NationalTeamController::class, 'candidates'])->middleware('can:athletes.update')->name('federations.teams.candidates');
    Route::post('/federations/{federation}/teams/{team}/memberships', [NationalTeamController::class, 'member'])->name('federations.teams.memberships.store');
    Route::post('/federations/{federation}/teams/{team}/memberships/bulk', [NationalTeamController::class, 'bulkMembers'])->name('federations.teams.memberships.bulk');
    Route::patch('/federations/{federation}/teams/{team}/memberships/{membership}', [NationalTeamController::class, 'updateMember'])->name('federations.teams.memberships.update');
    Route::post('/federations/{federation}/modalities', [NationalTeamController::class, 'modality'])->name('federations.modalities.store');
    Route::get('/federations/{federation}/calendar/excel', [CalendarExportController::class, 'excel'])->middleware('can:competitions.view')->name('federations.calendar.excel');
    Route::get('/federations/{federation}/calendar/pdf', [CalendarExportController::class, 'pdf'])->middleware('can:competitions.view')->name('federations.calendar.pdf');
    Route::post('/competitions/{competition}/people', [CompetitionRecordController::class, 'person'])->name('competitions.people.store');
    Route::patch('/competitions/{competition}/people/{person}', [CompetitionRecordController::class, 'person'])->name('competitions.people.update');
    Route::patch('/competitions/{competition}/participants/{participant}/trials', [CompetitionParticipationController::class, 'updateTrials'])->name('competitions.participants.trials.update');
    Route::post('/competitions/{competition}/participants', [CompetitionRecordController::class, 'participant'])->name('competitions.participants.store');
    Route::patch('/competitions/{competition}/participants/{participant}', [CompetitionRecordController::class, 'participant'])->name('competitions.participants.update');
    Route::post('/competitions/{competition}/trials', [CompetitionRecordController::class, 'trial'])->name('competitions.trials.store');
    Route::patch('/competitions/{competition}/trials/{trial}', [CompetitionRecordController::class, 'trial'])->name('competitions.trials.update');
    Route::post('/competitions/{competition}/entries', [CompetitionRecordController::class, 'entry'])->name('competitions.entries.store');
    Route::patch('/competitions/{competition}/entries/{entry}', [CompetitionRecordController::class, 'entry'])->name('competitions.entries.update');
    Route::post('/competitions/{competition}/results', [CompetitionRecordController::class, 'result'])->name('competitions.results.store');
    Route::patch('/competitions/{competition}/results/{result}', [CompetitionRecordController::class, 'result'])->name('competitions.results.update');
    Route::get('/competitions/{competition}/expenses', [CompetitionExpenseController::class, 'index'])->name('competitions.expenses.index');
    Route::post('/competitions/{competition}/expenses/batch', [CompetitionExpenseController::class, 'batch'])->name('competitions.expenses.batch');
    Route::post('/competitions/{competition}/expenses', [CompetitionRecordController::class, 'expense'])->name('competitions.expenses.store');
    Route::patch('/competitions/{competition}/expenses/{expense}', [CompetitionRecordController::class, 'expense'])->name('competitions.expenses.update');

    Route::get('/reports', [FederationReportController::class, 'index'])->middleware('can:federations.view')->name('reports.index');
    Route::get('/federations/{federation}/bank-accounts', [FederationBankAccountsController::class, 'edit'])->middleware('can:federations.update')->name('federations.bank-accounts.edit');
    Route::put('/federations/{federation}/bank-accounts', [FederationBankAccountsController::class, 'update'])->middleware('can:federations.update')->name('federations.bank-accounts.update');
    Route::get('/budget', [BudgetAllocationController::class, 'index'])->name('budget.index');
    Route::get('/budget/create', [BudgetAllocationController::class, 'create'])->name('budget.create');
    Route::post('/budget', [BudgetAllocationController::class, 'store'])->name('budget.store');
    Route::get('/budget/requests', [CompetitionBudgetRequestController::class, 'index'])->name('budget.requests.index');
    Route::get('/budget/requests/{budgetRequest}', [CompetitionBudgetRequestController::class, 'show'])->name('budget.requests.show');
    Route::post('/budget/requests/{budgetRequest}/reject', [CompetitionBudgetRequestController::class, 'reject'])->name('budget.requests.reject');
    Route::post('/competitions/{competition}/expenses/budget-requests', [CompetitionBudgetRequestController::class, 'store'])->name('competitions.expenses.budget-requests.store');
    Route::get('/budget/{allocation}/pdf', [BudgetAllocationController::class, 'pdf'])->name('budget.pdf');
    Route::get('/budget/{allocation}/print', [BudgetAllocationController::class, 'printDocument'])->name('budget.print');
    Route::get('/budget/{allocation}', [BudgetAllocationController::class, 'show'])->name('budget.show');
    Route::post('/budget/{allocation}/accept', [BudgetAllocationController::class, 'accept'])->name('budget.accept');
    Route::post('/budget/{allocation}/cancel', [BudgetAllocationController::class, 'cancel'])->name('budget.cancel');
    Route::get('/federations/{federation}/annual-report/excel', [FederationReportController::class, 'excel'])->middleware('can:federations.view')->name('federations.annual-report.excel');
    Route::get('/federations/{federation}/annual-report/pdf', [FederationReportController::class, 'pdf'])->middleware('can:federations.view')->name('federations.annual-report.pdf');
    Route::get('/federations/{federation}/annual-report', [FederationReportController::class, 'show'])->middleware('can:federations.view')->name('federations.annual-report');
    Route::get('/federations/{federation}/history/template', [FederationReportController::class, 'template'])->middleware('can:sports-history.import')->name('federations.history.template');
    Route::post('/federations/{federation}/history', [FederationReportController::class, 'preview'])->middleware('can:sports-history.import')->name('federations.history.preview');
    Route::get('/federations/{federation}/history/{import}', [FederationReportController::class, 'importPreview'])->middleware('can:sports-history.import')->name('federations.history.show');
    Route::post('/federations/{federation}/history/{import}/confirm', [FederationReportController::class, 'confirm'])->middleware('can:sports-history.import')->name('federations.history.confirm');
    Route::post('/federations/{federation}/categories', [SportsCategoryController::class, 'store'])->name('federations.categories.store');
    Route::post('/federations/{federation}/athletes/{athlete}/seasons', [AthleteSeasonController::class, 'store'])->scopeBindings()->middleware('can:athletes.update')->name('federations.athletes.seasons.store');

    Route::post('/federations/{federation}/athletes/{athlete}/performances', [AthletePerformanceController::class, 'store'])->scopeBindings()->middleware('can:athletes.update')->name('federations.athletes.performances.store');
    Route::patch('/federations/{federation}/athletes/{athlete}/performances/{performance}', [AthletePerformanceController::class, 'update'])->scopeBindings()->middleware('can:athletes.update')->name('federations.athletes.performances.update');
    Route::get('/athletes', [AthleteController::class, 'index'])->middleware('can:athletes.view')->name('athletes.index');
    Route::get('/competitions', [CompetitionController::class, 'index'])->middleware('can:competitions.view')->name('competitions.index');
    Route::get('/competitions/create', [CompetitionController::class, 'create'])->middleware('can:competitions.create')->name('competitions.create');
    Route::post('/competitions', [CompetitionController::class, 'store'])->middleware('can:competitions.create')->name('competitions.store');
    Route::get('/competitions/{competition}', [CompetitionController::class, 'show'])->middleware('can:competitions.view')->name('competitions.show');
    Route::get('/competitions/{competition}/edit', [CompetitionController::class, 'edit'])->middleware('can:competitions.update')->name('competitions.edit');
    Route::patch('/competitions/{competition}', [CompetitionController::class, 'update'])->middleware('can:competitions.update')->name('competitions.update');
    Route::post('/competitions/{competition}/documents', [SportsDocumentController::class, 'storeCompetition'])->name('competitions.documents.store');
    Route::get('/competitions/{competition}/documents/{document}', [SportsDocumentController::class, 'competition'])->name('competitions.documents.show');
    Route::get('/federations/{federation}/documents/{document}', [SportsDocumentController::class, 'federation'])
        ->middleware('can:federations.update')
        ->name('federations.documents.show');
    Route::get('/federations/{federation}/athletes/{athlete}/documents/{document}', [SportsDocumentController::class, 'athlete'])
        ->scopeBindings()
        ->middleware('can:athletes.update')
        ->name('federations.athletes.documents.show');
    Route::get('/federations', [FederationController::class, 'index'])
        ->middleware('can:federations.view')
        ->name('federations.index');
    Route::get('/federations/create', [FederationController::class, 'create'])
        ->middleware('can:federations.create')
        ->name('federations.create');
    Route::post('/federations', [FederationController::class, 'store'])
        ->middleware('can:federations.create')
        ->name('federations.store');
    Route::get('/federations/{federation}/edit', [FederationController::class, 'edit'])
        ->middleware('can:federations.update')
        ->name('federations.edit');
    Route::patch('/federations/{federation}', [FederationController::class, 'update'])
        ->middleware('can:federations.update')
        ->name('federations.update');
    Route::get('/federations/{federation}', [FederationController::class, 'show'])
        ->middleware('can:federations.view')
        ->name('federations.show');
    Route::get('/federations/{federation}/athletes', [FederationController::class, 'activeAthletes'])
        ->middleware('can:federations.view')
        ->name('federations.athletes.index');
    Route::get('/federations/{federation}/athletes/create', [AthleteController::class, 'create'])
        ->middleware('can:athletes.create')
        ->name('federations.athletes.create');
    Route::post('/federations/{federation}/athletes', [AthleteController::class, 'store'])
        ->middleware('can:athletes.create')
        ->name('federations.athletes.store');
    Route::post('/federations/{federation}/athletes/{athlete}/transfer', [AthleteController::class, 'transfer'])
        ->scopeBindings()->middleware(['can:athletes.update', 'can:federations.access-all'])->name('federations.athletes.transfer');
    Route::get('/federations/{federation}/athletes/{athlete}/edit', [AthleteController::class, 'edit'])
        ->scopeBindings()
        ->middleware('can:athletes.update')
        ->name('federations.athletes.edit');
    Route::get('/federations/{federation}/athletes/{athlete}/pdf', [AthleteController::class, 'pdf'])->scopeBindings()->middleware('can:athletes.view')->name('federations.athletes.pdf');
    Route::get('/federations/{federation}/athletes/{athlete}', [AthleteController::class, 'show'])
        ->scopeBindings()
        ->middleware('can:athletes.view')
        ->name('federations.athletes.show');
    Route::patch('/federations/{federation}/athletes/{athlete}', [AthleteController::class, 'update'])
        ->scopeBindings()
        ->middleware('can:athletes.update')
        ->name('federations.athletes.update');
    Route::patch('/federations/{federation}/profile', [FederationController::class, 'updateProfile'])
        ->middleware('can:federations.update')
        ->name('federations.profile.update');
    Route::patch('/federations/{federation}/media', [FederationController::class, 'updateMedia'])
        ->middleware('can:federations.update')
        ->name('federations.media.update');
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/notifications', [ProfileController::class, 'updateNotifications'])
        ->name('profile.notifications.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/users', [UserController::class, 'index'])
            ->middleware('can:users.view')->name('users.index');
        Route::get('/users/create', [UserController::class, 'create'])
            ->middleware('can:users.create')->name('users.create');
        Route::post('/users', [UserController::class, 'store'])
            ->middleware('can:users.create')->name('users.store');
        Route::patch('/users/{user}/status', [UserController::class, 'updateStatus'])
            ->middleware('can:users.block')->name('users.status.update');
        Route::get('/users/{user}/status-history', [UserController::class, 'statusHistory'])
            ->middleware('can:users.block')->name('users.status.history');
        Route::get('/users/{user}/edit', [UserController::class, 'edit'])
            ->middleware('can:users.update')->name('users.edit');
        Route::put('/users/{user}', [UserController::class, 'update'])
            ->middleware('can:users.update')->name('users.update');

        Route::get('/roles', [RoleController::class, 'index'])
            ->middleware('can:roles.manage')->name('roles.index');
        Route::get('/roles/create', [RoleController::class, 'create'])
            ->middleware('can:roles.manage')->name('roles.create');
        Route::post('/roles', [RoleController::class, 'store'])
            ->middleware('can:roles.manage')->name('roles.store');
        Route::get('/roles/{role}/edit', [RoleController::class, 'edit'])
            ->middleware('can:roles.manage')->name('roles.edit');
        Route::put('/roles/{role}', [RoleController::class, 'update'])
            ->middleware('can:roles.manage')->name('roles.update');
    });
});

require __DIR__.'/auth.php';

// Availability follows authentication, federation scope and action permissions.
foreach (Route::getRoutes() as $route) {
    $name = $route->getName() ?? '';
    if (! str_starts_with($name, 'competitions.') && ! str_starts_with($name, 'federations.calendar.')) {
        continue;
    }
    $permission = match (true) {
        $name === 'competitions.documents.show' => 'competitions.documents.view|competitions.update',
        $name === 'competitions.expenses.index' => 'competition-expenses.view|competition-expenses.manage',
        str_starts_with($name, 'competitions.expenses.') => 'competition-expenses.manage',
        in_array($name, ['competitions.create', 'competitions.store']) => 'competitions.create',
        $name === 'competitions.edit', ! in_array('GET', $route->methods()),
        in_array($name, ['competitions.participation.candidates', 'competitions.participation.people']) => 'competitions.update',
        default => 'competitions.view',
    };
    $route->middleware([
        PermissionMiddleware::class.':'.$permission,
        EnsureFeatureAvailable::class.':calendar'.(str_starts_with($name, 'federations.calendar.') ? ',calendar-exports' : ''),
    ]);
}

Route::get('/connection-check', fn () => response()->noContent()->header('Cache-Control', 'no-store'))
    ->withoutMiddleware([PreventRequestForgery::class, StartSession::class, ShareErrorsFromSession::class, EnsureFederationAccess::class, HandleInertiaRequests::class])
    ->name('connection.check');

if (app()->environment('local')) {
    Route::get('/dev/status/{variant}', function (string $variant) {
        abort_unless(in_array($variant, ['not-found', 'maintenance', 'disabled', 'forbidden', 'offline'], true), 404);

        return Inertia::render('Status/Show', ['variant' => $variant, 'preview' => true, 'presentation' => request()->query('presentation') === 'block' ? 'block' : 'page']);
    })->name('dev.status');
}

// Run web/session middleware for unknown URLs so signed-in users retain their shell.
Route::fallback(fn () => abort(404));
