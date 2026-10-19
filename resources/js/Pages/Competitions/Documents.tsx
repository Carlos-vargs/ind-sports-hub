import DocumentUpload, {
    type SavedDocument,
} from '@/components/sports/document-upload';
import { RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import routes from '@/routes/competitions/documents';
import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

export type ActivityDocument = Omit<SavedDocument, 'type'> & {
    type: string | null;
};

export default function Documents({
    competition,
    documents,
    canUpdate,
}: {
    competition: number;
    documents: ActivityDocument[];
    canUpdate: boolean;
}) {
    const form = useForm({ document: null as File | null });
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(routes.store.url(competition), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };
    return (
        <div className="space-y-6">
            {canUpdate && (
                <form noValidate onSubmit={submit} className="space-y-4">
                    <DocumentUpload
                        title="Documento"
                        optional={false}
                        file={form.data.document}
                        error={form.errors.document}
                        disabled={form.processing}
                        onChange={(file) => {
                            form.setData('document', file);
                            form.clearErrors('document');
                        }}
                    />
                    {form.progress && (
                        <p role="status" className="text-sm">
                            Subiendo documento: {form.progress.percentage}%
                        </p>
                    )}
                    <Button disabled={form.processing || !form.data.document}>
                        {form.processing ? 'Subiendo…' : 'Subir documento'}
                    </Button>
                    {form.recentlySuccessful && (
                        <p role="status" className="text-sm">
                            Documento adjuntado.
                        </p>
                    )}
                </form>
            )}
            <RecordSection
                className="dark:bg-card bg-white"
                title="Documentación"
            >
                {documents.length ? (
                    <ul className="space-y-3">
                        {documents.map((document) => (
                            <li key={document.id} className="space-y-1">
                                <a
                                    href={document.url}
                                    className="text-primary block break-words underline underline-offset-4"
                                >
                                    {document.name}
                                </a>
                                <p className="text-muted-foreground text-xs">
                                    {(document.size / 1024 / 1024).toFixed(2)}{' '}
                                    MB
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground">
                        No hay archivos registrados.
                    </p>
                )}
            </RecordSection>
        </div>
    );
}
