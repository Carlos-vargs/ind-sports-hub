<?php

namespace App\Notifications;

use App\Models\BudgetAllocation;
use Illuminate\Notifications\Notification;

class BudgetAssigned extends Notification
{
    public function __construct(public BudgetAllocation $allocation) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return ['allocation_id' => $this->allocation->id, 'reference' => $this->allocation->reference,
            'message' => 'Nueva asignación presupuestaria pendiente de revisión.'];
    }
}
