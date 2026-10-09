import DocumentUpload, {
    type SavedDocument,
} from '@/components/sports/document-upload';
import {
    RecordField,
    RecordSection,
    UnknownBoolean,
} from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import federationRoutes from '@/routes/federations';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';
export type EditableFederation = {
    id: number;
    name: string;
    acronym: string;
    headquarters: string;
    description: string;
    is_olympic: boolean | null;
    documents: SavedDocument[];
};
export default function FederationForm({
    federation,
    documentTypes,
}: {
    federation?: EditableFederation;
    documentTypes: Record<string, string>;
}) {
    const form = useForm({
        name: federation?.name ?? '',
        acronym: federation?.acronym ?? '',
        headquarters: federation?.headquarters ?? '',
        description: federation?.description ?? '',
        is_olympic: federation?.is_olympic ?? (null as boolean | null),
        documents: Object.fromEntries(
            Object.keys(documentTypes).map((key) => [key, null]),
        ) as Record<string, File | null>,
    });
    const { data, setData, errors, processing, progress } = form;
    const fieldError = (key: string) => (errors as Record<string, string>)[key];
    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        form.transform((values) => ({
            ...values,
            ...(federation ? { _method: 'patch' } : {}),
        }));
        form.post(
            federation
                ? federationRoutes.update.url(federation.id)
                : federationRoutes.store.url(),
            { forceFormData: true },
        );
    };
    const cancelUrl = federation
        ? federationRoutes.show.url(federation.id)
        : federationRoutes.index.url();
    return (
        <form noValidate onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <RecordSection
                        title="Información general"
                        description="Identificación y sede de la federación."
                    >
                        <div className="grid gap-5 md:grid-cols-2">
                            <RecordField
                                label="Nombre oficial"
                                value={data.name}
                                onChange={(value) => setData('name', value)}
                                error={errors.name}
                                required
                                disabled={processing}
                            />
                            <RecordField
                                label="Siglas"
                                value={data.acronym}
                                onChange={(value) =>
                                    setData('acronym', value.toUpperCase())
                                }
                                error={errors.acronym}
                                required
                                maxLength={20}
                                disabled={processing}
                            />
                        </div>
                        <RecordField
                            label="Sede"
                            value={data.headquarters}
                            onChange={(value) => setData('headquarters', value)}
                            error={errors.headquarters}
                            required
                            disabled={processing}
                        />
                        <RecordField
                            label="Descripción"
                            value={data.description}
                            onChange={(value) => setData('description', value)}
                            error={errors.description}
                            type="textarea"
                            required
                            maxLength={2000}
                            disabled={processing}
                        />
                    </RecordSection>
                    <div className="space-y-6">
                        {Object.entries(documentTypes).map(([type, title]) => (
                            <DocumentUpload
                                key={type}
                                title={title}
                                file={data.documents[type]}
                                saved={federation?.documents.find(
                                    (doc) => doc.type === type,
                                )}
                                error={fieldError(`documents.${type}`)}
                                disabled={processing}
                                onChange={(file) =>
                                    setData('documents', {
                                        ...data.documents,
                                        [type]: file,
                                    })
                                }
                            />
                        ))}
                    </div>
                    {fieldError('documents') && (
                        <p className="text-destructive text-sm">
                            {fieldError('documents')}
                        </p>
                    )}
                </div>
                <aside className="space-y-6 lg:col-span-4">
                    <RecordSection title="Clasificación deportiva">
                        <UnknownBoolean
                            optional
                            label="¿Es olímpica?"
                            value={data.is_olympic}
                            onChange={(value) => setData('is_olympic', value)}
                            error={errors.is_olympic}
                            disabled={processing}
                        />
                    </RecordSection>
                </aside>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={processing}>
                    {processing ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <Save />
                    )}
                    {federation ? 'Guardar cambios' : 'Crear federación'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={cancelUrl}>Cancelar</Link>
                </Button>
                {progress && (
                    <p role="status" className="text-muted-foreground text-sm">
                        Subiendo archivos: {progress.percentage}%
                    </p>
                )}
            </div>
        </form>
    );
}
