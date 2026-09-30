<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RoleRequest;
use App\Support\PermissionCatalog;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Roles/Index', [
            'roles' => Role::query()
                ->withCount(['users', 'permissions'])
                ->orderBy('name')
                ->get(['id', 'name']),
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
