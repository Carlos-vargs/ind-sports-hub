<?php

return [
    'calendar' => [
        'state' => env('CALENDAR_STATE', 'available'),
        'message' => env('CALENDAR_MESSAGE'),
    ],
    'calendar-exports' => [
        'state' => env('CALENDAR_EXPORTS_STATE', 'available'),
        'message' => env('CALENDAR_EXPORTS_MESSAGE'),
    ],
];
