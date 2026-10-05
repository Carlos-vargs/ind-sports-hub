<?php

use Illuminate\Support\Facades\Validator;

test('laravel form validation and authentication use Spanish messages and field labels', function () {
    expect(config('app.locale'))->toBe('es')->and(config('app.fallback_locale'))->toBe('es');
    $validator = Validator::make(['bank_name' => str_repeat('x', 101), 'email' => 'invalido', 'password' => 'x', 'bank_codes' => ['x', 'x'], 'accounts' => [['account_number' => '']]], [
        'bank_name' => 'max:100', 'email' => 'email', 'password' => 'min:8', 'bank_codes.*' => 'distinct', 'accounts.*.account_number' => 'required',
    ]);
    expect($validator->errors()->first('bank_name'))->toBe('El campo banco no debe ser mayor que 100 caracteres.')
        ->and($validator->errors()->first('email'))->toBe('El campo correo electrónico no es un correo válido.')
        ->and($validator->errors()->first('password'))->toContain('contraseña')
        ->and($validator->errors()->first('accounts.0.account_number'))->toBe('El campo número de cuenta es obligatorio.')
        ->and(__('auth.failed'))->toBe('Estas credenciales no coinciden con nuestros registros.')
        ->and(__('passwords.token'))->toContain('contraseña');
    $this->post('/login', ['email' => 'invalido', 'password' => 'x'])->assertSessionHasErrors(['email' => 'El campo correo electrónico no es un correo válido.']);
    $this->post('/forgot-password', ['email' => ''])->assertSessionHasErrors(['email' => 'El campo correo electrónico es obligatorio.']);
});
