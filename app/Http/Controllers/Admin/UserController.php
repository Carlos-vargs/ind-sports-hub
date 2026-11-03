<?php

namespace App\Http\Controllers\Admin;

use App\Enums\NicaraguaDepartment;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserStatusRequest;
use App\Http\Requests\Admin\UserStoreRequest;
use App\Http\Requests\Admin\UserUpdateRequest;
use App\Models\Federation;
use App\Models\User;
use App\Support\PermissionCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'state' => ['nullable', Rule::in(['enabled', 'blocked'])],
            'role_id' => ['nullable', 'integer', 'exists:roles,id'],
            'federation_id' => ['nullable', 'integer', 'exists:federations,id'],
        ]);
        $query = User::query();
        if (filled($filters['q'] ?? null)) {
            $literal = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower(trim($filters['q'])));
            $query->where(fn ($q) => $q->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", ["%{$literal}%"])
                ->orWhereRaw("LOWER(email) LIKE ? ESCAPE '!'", ["%{$literal}%"]));
        }
        if (filled($filters['state'] ?? null)) {
            $filters['state'] === 'blocked' ? $query->whereNotNull('blocked_at') : $query->whereNull('blocked_at');
        }
        if (filled($filters['role_id'] ?? null)) {
            $query->whereHas('roles', fn ($q) => $q->where('roles.id', $filters['role_id']));
        }
        if (filled($filters['federation_id'] ?? null)) {
            $query->whereHas('federations', fn ($q) => $q->where('federations.id', $filters['federation_id']));
        }

        return Inertia::render('Admin/Users/Index', [
            'users' => (clone $query)->with('roles:id,name')->withCount('permissions')
                ->orderBy('name')->orderBy('id')->paginate(15)->withQueryString()
                ->through(fn (User $user): array => [
                    ...$user->only(['id', 'name', 'email', 'department', 'blocked_at']),
                    'roles' => $user->roles->pluck('name')->values(),
                    'direct_permissions_count' => $user->permissions_count,
                ]),
            'counts' => [
                'total' => (clone $query)->count(),
                'enabled' => (clone $query)->whereNull('blocked_at')->count(),
                'blocked' => (clone $query)->whereNotNull('blocked_at')->count(),
                'without_role' => (clone $query)->doesntHave('roles')->count(),
            ],
            'filters' => $filters,
            'roles' => Role::query()->orderBy('name')->get(['id', 'name']),
            'federations' => Federation::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function updateStatus(UserStatusRequest $request, User $user): RedirectResponse
    {
        DB::transaction(function () use ($request, $user): void {
            // Serialize administrator checks before locking a target to avoid cross-block deadlocks.
            Role::query()->where('name', 'Administrador')->where('guard_name', 'web')->lockForUpdate()->first();
            $target = User::query()->lockForUpdate()->findOrFail($user->id);
            $blocked = $request->boolean('blocked');
            if ($blocked && $target->is($request->user())) {
                throw ValidationException::withMessages(['reason' => 'No puedes bloquear tu propia cuenta.']);
            }
            if ($blocked === ($target->blocked_at !== null)) {
                return;
            }
            if ($blocked && $target->hasRole('Administrador') && ! User::role('Administrador')->whereNull('blocked_at')->whereKeyNot($target->id)->exists()) {
                throw ValidationException::withMessages(['reason' => 'No puedes bloquear al último Administrador habilitado.']);
            }
            $target->forceFill(['blocked_at' => $blocked ? now() : null])->save();
            if ($blocked) {
                $target->forceFill(['remember_token' => Str::random(60)])->save();
                if (config('session.driver') === 'database') {
                    DB::connection(config('session.connection'))->table(config('session.table', 'sessions'))->where('user_id', $target->id)->delete();
                }
            }
            DB::table('user_account_changes')->insert([
                'user_id' => $target->id,
                'recorded_by' => $request->user()->id,
                'action' => $blocked ? 'blocked' : 'enabled',
                'reason' => $blocked ? $request->validated('reason') : null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return back()->with('status', 'user-status-updated');
    }

    public function statusHistory(User $user): JsonResponse
    {
        return response()->json(DB::table('user_account_changes as changes')
            ->leftJoin('users as actors', 'actors.id', '=', 'changes.recorded_by')
            ->where('changes.user_id', $user->id)->orderByDesc('changes.id')
            ->select(['changes.id', 'changes.action', 'changes.reason', 'changes.created_at', 'actors.name as actor'])
            ->paginate(15)->through(fn (object $change): array => [
                ...get_object_vars($change),
                'created_at' => Carbon::parse($change->created_at)->toISOString(),
            ]));
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Users/Create', $this->formOptions());
    }

    public function store(UserStoreRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $relations = $this->pullRelations($validated);

        $user = DB::transaction(function () use ($validated, $relations): User {
            $user = User::query()->create([
                ...$validated,
                'name' => trim($validated['first_name'].' '.$validated['last_name']),
                'email_verified_at' => now(),
            ]);
            $this->syncRelations($user, $relations);

            return $user;
        });

        return redirect()->route('admin.users.edit', $user)->with('status', 'user-created');
    }

    public function edit(User $user): Response
    {
        return Inertia::render('Admin/Users/Edit', [
            ...$this->formOptions(),
            'user' => [
                ...$user->only([
                    'id', 'first_name', 'last_name', 'email', 'phone',
                    'department', 'address',
                ]),
                'role_ids' => $user->roles()->pluck('roles.id')->values(),
                'permission_ids' => $user->permissions()->pluck('permissions.id')->values(),
                'federation_ids' => $user->federations()->pluck('federations.id')->values(),
            ],
        ]);
    }

    public function update(UserUpdateRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();
        $relations = $this->pullRelations($validated);

        if (blank($validated['password'] ?? null)) {
            unset($validated['password']);
        }

        DB::transaction(function () use ($user, $validated, $relations): void {
            $user->update([
                ...$validated,
                'name' => trim($validated['first_name'].' '.$validated['last_name']),
            ]);
            $this->syncRelations($user, $relations);
        });

        return back()->with('status', 'user-updated');
    }

    /** @return array<string, mixed> */
    private function formOptions(): array
    {
        return [
            'departments' => NicaraguaDepartment::options(),
            'roles' => Role::query()->orderBy('name')->get(['id', 'name']),
            'permissions' => PermissionCatalog::options(
                Permission::query()->get(['id', 'name']),
            ),
            'federations' => Federation::query()->orderBy('name')->get(['id', 'name', 'acronym']),
        ];
    }

    /** @param array<string, mixed> $validated
     * @return array{roles: array<int>, permissions: array<int>, federations: array<int>}
     */
    private function pullRelations(array &$validated): array
    {
        return [
            'roles' => Arr::pull($validated, 'role_ids', []),
            'permissions' => Arr::pull($validated, 'permission_ids', []),
            'federations' => Arr::pull($validated, 'federation_ids', []),
        ];
    }

    /** @param array{roles: array<int>, permissions: array<int>, federations: array<int>} $relations */
    private function syncRelations(User $user, array $relations): void
    {
        $user->syncRoles(Role::query()->whereKey($relations['roles'])->get());
        $user->syncPermissions(Permission::query()->whereKey($relations['permissions'])->get());
        $user->federations()->sync($relations['federations']);
    }
}
