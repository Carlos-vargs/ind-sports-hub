<?php

use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

afterEach(fn () => TrustProxies::flushState());

beforeEach(function () {
    Route::middleware('web')->get('/_proxy-test', fn (Request $request) => response()->json([
        'scheme' => $request->getScheme(), 'host' => $request->getHost(), 'ip' => $request->ip(),
    ]));
    config(['trustedproxy.proxies' => ['192.0.2.10']]);
});

test('explicitly trusted proxies supply https and client ip without overriding the host', function () {
    $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.10'])
        ->withHeaders(['X-Forwarded-Proto' => 'https', 'X-Forwarded-For' => '198.51.100.9', 'X-Forwarded-Host' => 'unexpected.example'])
        ->get('http://preview.example.test/_proxy-test')->assertOk()
        ->assertJson(['scheme' => 'https', 'host' => 'preview.example.test', 'ip' => '198.51.100.9']);
});

test('untrusted callers cannot spoof https or client ip', function () {
    $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.20'])
        ->withHeaders(['X-Forwarded-Proto' => 'https', 'X-Forwarded-For' => '198.51.100.9'])
        ->get('http://preview.example.test/_proxy-test')->assertOk()
        ->assertJson(['scheme' => 'http', 'host' => 'preview.example.test', 'ip' => '192.0.2.20']);
});
