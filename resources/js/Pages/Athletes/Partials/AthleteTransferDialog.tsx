import ChoiceField from '@/components/sports/choice-field';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import { RecordField } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import routes from '@/routes/federations/athletes';
import { useForm } from '@inertiajs/react';
import { useId, type FormEvent } from 'react';

export type TransferFederation = { id: number; name: string; acronym: string };

export default function AthleteTransferDialog({
    athleteId,
    federationId,
    federations,
    onClose,
    onCloseAutoFocus,
}: {
    athleteId: number;
    federationId: number;
    federations: TransferFederation[];
    onClose: () => void;
    onCloseAutoFocus: (event: Event) => void;
}) {
    const id = useId();
    const form = useForm({ destination_federation_id: '', notes: '' });
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(
            routes.transfer.url({
                federation: federationId,
                athlete: athleteId,
            }),
            { onSuccess: onClose },
        );
    };
    return (
        <Modal
            onCloseAutoFocus={onCloseAutoFocus}
            title="Transferir de federación"
            size="compact"
            description="El traslado se aplicará hoy. Se cerrarán las membresías abiertas de la federación actual; los logros y resultados conservarán su federación de origen."
            onClose={() => {
                if (!form.processing) onClose();
            }}
        >
            <form id={id} onSubmit={submit} noValidate className="space-y-5">
                <ChoiceField
                    label="Federación de destino"
                    value={form.data.destination_federation_id}
                    options={federations.map((f) => ({
                        value: String(f.id),
                        label: `${f.name} · ${f.acronym}`,
                    }))}
                    onChange={(value) =>
                        form.setData('destination_federation_id', value)
                    }
                    disabled={form.processing}
                    error={form.errors.destination_federation_id}
                />
                <RecordField
                    label="Observación"
                    optional
                    type="textarea"
                    maxLength={1000}
                    value={form.data.notes}
                    onChange={(value) => form.setData('notes', value)}
                    disabled={form.processing}
                    error={form.errors.notes}
                />
                <p className="text-muted-foreground text-sm">
                    El atleta conservará su expediente y documentos. Deberás
                    elegir una categoría de la federación de destino después del
                    traslado.
                </p>
                <ModalActions>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={form.processing}
                        onClick={onClose}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" form={id} disabled={form.processing}>
                        {form.processing
                            ? 'Transfiriendo…'
                            : 'Confirmar transferencia'}
                    </Button>
                </ModalActions>
            </form>
        </Modal>
    );
}
