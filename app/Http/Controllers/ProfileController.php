<?php

namespace App\Http\Controllers;

use App\Enums\NicaraguaDepartment;
use App\Http\Requests\NotificationPreferencesUpdateRequest;
use App\Http\Requests\ProfileUpdateRequest;
use App\Models\Federation;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        $canManageRoles = $request->user()->can('roles.manage');
        $canAssignFederations = $request->user()->can('federations.assign');

        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
            'departments' => NicaraguaDepartment::options(),
            'currentRole' => $request->user()->getRoleNames()->first(),
            'canManageRoles' => $canManageRoles,
            'availableRoles' => $canManageRoles
                ? Role::query()->orderBy('name')->pluck('name')->values()
                : [],
            'canAssignFederations' => $canAssignFederations,
            'availableFederations' => $canAssignFederations
                ? Federation::query()
                    ->orderBy('name')
                    ->get(['id', 'name', 'acronym'])
                : [],
            'assignedFederationIds' => $canAssignFederations
                ? $request->user()->federations()->pluck('federations.id')->values()
                : [],
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $canManageRoles = $request->user()->can('roles.manage');
        $canAssignFederations = $request->user()->can('federations.assign');
        $validated = $request->validated();
        $role = Arr::pull($validated, 'role');
        $federationIds = Arr::pull($validated, 'federation_ids', []);

        $request->user()->fill($validated);
        $request->user()->name = trim(
            $request->user()->first_name.' '.$request->user()->last_name,
        );

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        if ($role && $canManageRoles) {
            $request->user()->syncRoles($role);
        }

        if ($canAssignFederations) {
            $request->user()->federations()->sync($federationIds);
        }

        return Redirect::route('profile.edit');
    }

    /**
     * Update the user's notification preferences.
     */
    public function updateNotifications(NotificationPreferencesUpdateRequest $request): RedirectResponse
    {
        $request->user()->update([
            'notification_preferences' => $request->validated(),
        ]);

        return Redirect::route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
