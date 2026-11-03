<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RoleRequest;
use App\Support\PermissionCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'permission_id' => ['nullable', 'integer', 'exists:permissions,id'],
            'assignment' => ['nullable', Rule::in(['assigned', 'unassigned'])],
        ]);
        $query = Role::query();
        if (filled($filters['q'] ?? null)) {
            $literal = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower(trim($filters['q'])));
            $query->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", ["%{$literal}%"]);
        }
        if (filled($filters['permission_id'] ?? null)) {
            $query->whereHas('permissions', fn ($q) => $q->where('permissions.id', $filters['permission_id']));
        }
        if (filled($filters['assignment'] ?? null)) {
            $filters['assignment'] === 'assigned' ? $query->has('users') : $query->doesntHave('users');
        }

        return Inertia::render('Admin/Roles/Index', [
            'roles' => (clone $query)->withCount(['users', 'permissions'])->orderBy('name')->orderBy('id')
                ->paginate(15)->withQueryString(),
            'counts' => [
                'total' => (clone $query)->count(),
                'assigned' => (clone $query)->has('users')->count(),
                'unassigned' => (clone $query)->doesntHave('users')->count(),
                'permissions' => Permission::query()->count(),
            ],
            'filters' => $filters,
            'permissions' => PermissionCatalog::options(Permission::query()->get(['id', 'name'])),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Roles/Create', [
            'permissions' => PermissionCatalog::options(
                Permission::query()->get(['id', 'name']),
            ),
        ]);
    }

    public function store(RoleRequest $request): RedirectResponse
    {
        $role = Role::create(['name' => $request->validated('name')]);
        $role->syncPermissions(
            Permission::query()->whereKey($request->validated('permission_ids', []))->get(),
        );

        return redirect()->route('admin.roles.edit', $role)->with('status', 'role-created');
    }

    public function edit(Role $role): Response
    {
        return Inertia::render('Admin/Roles/Edit', [
            'role' => [
                ...$role->only(['id', 'name']),
                'permission_ids' => $role->permissions()->pluck('permissions.id')->values(),
                'is_system' => $role->name === 'Administrador',
            ],
            'permissions' => PermissionCatalog::options(
                Permission::query()->get(['id', 'name']),
            ),
        ]);
    }

    public function update(RoleRequest $request, Role $role): RedirectResponse
    {
        if ($role->name !== 'Administrador') {
            $role->update(['name' => $request->validated('name')]);
        }

        $role->syncPermissions(
            Permission::query()->whereKey($request->validated('permission_ids', []))->get(),
        );

        return back()->with('status', 'role-updated');
    }
}
