<?php

namespace App\Exceptions;

use Symfony\Component\HttpKernel\Exception\HttpException;

class FeatureUnavailable extends HttpException
{
    public function __construct(public readonly string $feature, public readonly array $availability)
    {
        parent::__construct($availability['state'] === 'maintenance' ? 503 : 403,
            $availability['message'] ?? ($availability['state'] === 'maintenance'
                ? 'Esta funcionalidad está en mantenimiento.' : 'Esta funcionalidad no está habilitada.'),
            headers: $availability['state'] === 'maintenance' ? ['Retry-After' => '60'] : []);
    }
}
