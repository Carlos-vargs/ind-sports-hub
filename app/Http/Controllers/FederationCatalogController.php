<?php

namespace App\Http\Controllers;

use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\SportsCategoryBase;
use App\Models\SportsModality;
use App\Support\CategoryCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class FederationCatalogController extends Controller
{
    private function categoriesPermission(Request $request): void
    {
        abort_unless($request->user()->can('athletes.create') || $request->user()->can('athletes.update'), 403);
    }

    public function category(Request $request, Federation $federation, ?SportsCategoryBase $categoryBase = null)
    {
        $this->categoriesPermission($request);
        abort_if($categoryBase && $categoryBase->federation_id !== $federation->id, 404);
        $request->merge(['name' => trim((string) $request->input('name')), 'discipline' => trim((string) $request->input('discipline'))]);
        $data = $request->validate(['name' => ['required', 'string', 'max:100'], 'discipline' => ['required', 'string', 'max:100'], 'is_active' => ['required', 'boolean']]);
        $data['name'] = trim($data['name']);
        $data['discipline'] = trim($data['discipline']);
        $descriptor = CategoryCatalog::describe($data['name'], $data['discipline']);
        $data['name'] = $descriptor['name'];
        $duplicate = SportsCategoryBase::where('federation_id', $federation->id)->where('catalog_key', $descriptor['catalog_key'])->when($categoryBase, fn ($q) => $q->whereKeyNot($categoryBase->id))->exists();
        if ($duplicate) {
            throw ValidationException::withMessages(['name' => 'Ya existe esta categoría en la disciplina.']);
        }
        ($categoryBase ?? new SportsCategoryBase)->fill([...$data, 'federation_id' => $federation->id, 'catalog_key' => $descriptor['catalog_key'], 'needs_review' => $descriptor['needs_review']])->save();

        return back()->with('status', 'catalog-saved');
    }

    public function type(Request $request, Federation $federation, SportsCategoryBase $categoryBase, ?SportsCategory $categoryType = null)
    {
        $this->categoriesPermission($request);
        abort_unless($categoryBase->federation_id === $federation->id, 404);
        abort_if($categoryType && $categoryType->base_id !== $categoryBase->id, 404);
        $data = $request->validate(['type_label' => ['nullable', 'string', 'max:100'], 'branch' => ['nullable', 'string', 'max:100'], 'sex' => ['nullable', Rule::in(['male', 'female', 'mixed'])], 'min_age' => ['nullable', 'integer', 'between:0,130'], 'max_age' => ['nullable', 'integer', 'between:0,130', ...($request->filled('min_age') ? ['gte:min_age'] : [])], 'is_active' => ['required', 'boolean']]);
        foreach (['type_label', 'branch', 'sex', 'min_age', 'max_age'] as $field) {
            $data[$field] = filled($data[$field] ?? null) ? (is_string($data[$field]) ? trim($data[$field]) : $data[$field]) : null;
        }
        DB::transaction(function () use ($categoryBase, $categoryType, $data, $federation) {
            SportsCategoryBase::whereKey($categoryBase->id)->lockForUpdate()->firstOrFail();
            $query = $categoryBase->types()->when($categoryType, fn ($q) => $q->whereKeyNot($categoryType->id));
            foreach (['type_label', 'branch', 'sex', 'min_age', 'max_age'] as $field) {
                $query->where($field, $data[$field]);
            }
            if ($query->exists()) {
                throw ValidationException::withMessages(['type_label' => 'Ya existe este tipo dentro de la categoría.']);
            }
            $type = $categoryType ?? new SportsCategory(['federation_id' => $federation->id, 'base_id' => $categoryBase->id, 'name' => $categoryBase->name, 'discipline' => $categoryBase->discipline]);
            $type->fill($data);
            if (! $type->exists) {
                $type->category_key = hash('sha256', SportsCategory::key($type->getAttributes()).'|'.($data['type_label'] ?? ''));
            }
            $type->save();
        });

        return back()->with('status', 'catalog-saved');
    }

    public function modality(Request $request, Federation $federation, ?SportsModality $modality = null)
    {
        abort_unless($request->user()->can('competitions.update') || $request->user()->can('athletes.update'), 403);
        abort_if($modality && $modality->federation_id !== $federation->id, 404);
        $request->merge(['name' => trim((string) $request->input('name')), 'discipline' => trim((string) $request->input('discipline'))]);
        $data = $request->validate(['name' => ['required', 'string', 'max:255'], 'is_active' => ['required', 'boolean']]);
        $data['name'] = trim($data['name']);
        if (SportsModality::where('federation_id', $federation->id)->whereRaw('LOWER(name) = ?', [mb_strtolower($data['name'])])->when($modality, fn ($q) => $q->whereKeyNot($modality->id))->exists()) {
            throw ValidationException::withMessages(['name' => 'Ya existe esta modalidad.']);
        }
        ($modality ?? new SportsModality)->fill([...$data, 'federation_id' => $federation->id])->save();

        return back()->with('status', 'catalog-saved');
    }
}
