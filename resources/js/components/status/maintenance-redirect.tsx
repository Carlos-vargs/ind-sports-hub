import { router } from '@inertiajs/react';
import { useEffect } from 'react';

// A pre-rendered artisan down page is served before Laravel/Inertia can boot.
export function MaintenanceRedirect() {
    useEffect(
        () =>
            router.on('invalid', (event) => {
                const { response } = event.detail;
                if (
                    response.status === 503 &&
                    typeof response.data === 'string' &&
                    response.data.includes('name="ind-maintenance"')
                ) {
                    event.preventDefault();
                    // Reload the current GET page; never repeat a failed write.
                    window.location.reload();
                }
            }),
        [],
    );
    return null;
}
