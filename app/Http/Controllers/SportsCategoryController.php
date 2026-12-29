<?php

namespace App\Http\Controllers;

use App\Models\Federation;
use App\Models\SportsCategory;
use Illuminate\Http\Request;

class SportsCategoryController extends Controller
{
    public function store(Request $request, Federation $federation)
    {
        abort_unless($request->user()->can('athletes.create') || $request->user()->can('athletes.update'), 403);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'], 'discipline' => ['required', 'string', 'max:100'],
            'branch' => ['nullable', 'string', 'max:100'], 'sex' => ['nullable', 'in:female,male,mixed'],
            'min_age' => ['nullable', 'integer', 'between:0,130'],
            'max_age' => ['nullable', 'integer', 'between:0,130', ...(filled($request->input('min_age')) ? ['gte:min_age'] : [])],
        ]);
        foreach (['name', 'discipline', 'branch'] as $field) {
            $data[$field] = filled($data[$field] ?? null) ? trim($data[$field]) : null;
        }
        SportsCategory::firstOrCreate(['federation_id' => $federation->id, 'category_key' => SportsCategory::key($data)], $data);

        return back()->with('status', 'sports-category-saved');
    }
}
