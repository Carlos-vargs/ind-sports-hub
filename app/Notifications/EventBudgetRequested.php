<?php

namespace App\Notifications;

use App\Models\CompetitionBudgetRequest;
use Illuminate\Notifications\Notification;

class EventBudgetRequested extends Notification
{
    public function __construct(public CompetitionBudgetRequest $budgetRequest) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return ['budget_request_id' => $this->budgetRequest->id, 'competition_id' => $this->budgetRequest->competition_id,
            'message' => 'Nueva solicitud de presupuesto para una actividad.'];
    }
}
