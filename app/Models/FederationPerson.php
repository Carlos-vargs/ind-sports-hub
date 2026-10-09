<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['federation_id', 'user_id', 'name', 'affiliation', 'role'])]
class FederationPerson extends Model {}
