<?php

namespace App\Http\Controllers\Admin;

use App\Enums\NicaraguaDepartment;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserStoreRequest;
use App\Http\Requests\Admin\UserUpdateRequest;
use App\Models\Federation;
use App\Models\User;
use App\Support\PermissionCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Users/Index', [
            'users' => User::query()
                ->with(['roles:id,name'])
                ->withCount('permissions')
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'department'])
                ->map(fn (User $user): array => [
                    ...$user->only(['id', 'name', 'email', 'department']),
                    'roles' => $user->roles->pluck('name')->values(),
                    'direct_permissions_count' => $user->permissions_count,
                ]),
        ]);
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
