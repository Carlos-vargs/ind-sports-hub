import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fieldLabel } from '@/lib/field-label';
import { CloudUpload, Download, FileText, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';

export type SavedDocument = {
    id: number;
    type: string;
    name: string;
    size: number;
    mime_type: string;
    url: string;
};

export default function DocumentUpload({
    title,
    file,
    saved,
    error,
    disabled,
    onChange,
    imagesOnly = false,
    optional = true,
}: {
    title: string;
    file: File | null;
    saved?: SavedDocument;
    error?: string;
    disabled: boolean;
    onChange: (file: File | null) => void;
    imagesOnly?: boolean;
    optional?: boolean;
}) {
    const id = useId();
    const input = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [clientError, setClientError] = useState<string>();
    const select = (files: File[]) => {
        if (disabled) return;
        if (files.length !== 1) {
            setClientError('Selecciona un solo archivo.');
            return;
        }
        const candidate = files[0];
        if (
            imagesOnly &&
            (!/\.(jpe?g|png|webp)$/i.test(candidate.name) ||
                !['image/jpeg', 'image/png', 'image/webp'].includes(
                    candidate.type,
                ))
        ) {
            setClientError('Selecciona una fotografía JPG, PNG o WEBP.');
            return;
        }
        if (candidate.size > 10 * 1024 * 1024) {
            setClientError('El archivo debe pesar como máximo 10 MB.');
            return;
        }
        if (
            !/\.(pdf|jpe?g|png|webp)$/i.test(candidate.name) ||
            ![
                'application/pdf',
                'image/jpeg',
                'image/png',
                'image/webp',
            ].includes(candidate.type)
        ) {
            setClientError('Selecciona un PDF o una imagen JPG, PNG o WEBP.');
            return;
        }
        setClientError(undefined);
        onChange(candidate);
    };
    return (
        <Card className="rounded-lg shadow-none">
            <CardHeader>
                <CardTitle>{fieldLabel(title, optional)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div
                    className={`bg-card rounded-lg border border-dashed ${dragging ? 'border-primary bg-primary/5' : 'border-border'}`}
                    onDragOver={(event) => {
                        event.preventDefault();
                        if (!disabled) setDragging(true);
                    }}
                    onDragLeave={(event) => {
                        if (
                            !event.currentTarget.contains(
                                event.relatedTarget as Node,
                            )
                        )
                            setDragging(false);
                    }}
                    onDrop={(event) => {
                        event.preventDefault();
                        setDragging(false);
                        select(Array.from(event.dataTransfer.files));
                    }}
                >
                    <input
                        ref={input}
                        id={id}
                        type="file"
                        aria-label={`${title}: seleccionar archivo`}
                        accept={
                            imagesOnly
                                ? '.jpg,.jpeg,.png,.webp'
                                : '.pdf,.jpg,.jpeg,.png,.webp'
                        }
                        disabled={disabled}
                        className="sr-only"
                        tabIndex={-1}
                        onChange={(event) => {
                            if (event.target.files?.length)
                                select(Array.from(event.target.files));
                            event.target.value = '';
                        }}
                    />
                    <button
                        type="button"
                        disabled={disabled}
                        aria-label={`Subir ${title}`}
                        aria-describedby={`${id}-help`}
                        aria-invalid={Boolean(clientError || error)}
                        onClick={() => input.current?.click()}
                        className="group/upload focus-visible:ring-ring min-h-72 w-full cursor-pointer rounded-lg p-6 text-center focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <span className="block text-xl font-bold">
                            Subir archivo
                        </span>
                        <span className="text-muted-foreground mt-2 block text-sm">
                            Arrastra el archivo aquí o haz clic para subirlo
                        </span>
                        <span className="relative mx-auto mt-10 block h-28 w-32">
                            <span className="border-primary absolute inset-0 rounded-md border border-dashed opacity-0 transition-opacity group-hover/upload:opacity-100 group-focus-visible/upload:opacity-100" />
                            <span className="bg-card text-muted-foreground relative flex h-28 w-32 items-center justify-center rounded-md shadow-[0px_10px_50px_rgba(0,0,0,0.1)] transition-transform group-hover/upload:translate-x-5 group-hover/upload:-translate-y-5 group-focus-visible/upload:translate-x-5 group-focus-visible/upload:-translate-y-5 motion-reduce:transform-none dark:bg-white/10">
                                <CloudUpload
                                    className="size-6"
                                    aria-hidden="true"
                                />
                            </span>
                        </span>
                    </button>
                </div>
                <p id={`${id}-help`} className="text-muted-foreground text-xs">
                    {imagesOnly ? 'JPG, PNG o WEBP' : 'PDF, JPG, PNG o WEBP'} ·
                    Máximo 10 MB
                </p>
                {file && (
                    <div
                        className="bg-muted/40 rounded-md border p-4"
                        aria-live="polite"
                    >
                        <div className="flex items-center gap-2">
                            <FileText className="size-4 shrink-0" />
                            <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                {file.name}
                            </span>
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                disabled={disabled}
                                aria-label={`Quitar selección de ${title}`}
                                onClick={() => onChange(null)}
                            >
                                <X />
                            </Button>
                        </div>
                        <div className="text-muted-foreground mt-2 flex flex-wrap justify-between gap-2 text-xs">
                            <span>
                                {(file.size / 1024 / 1024).toFixed(2)} MB ·{' '}
                                {file.type}
                            </span>
                            <span>Se guardará al enviar</span>
                        </div>
                    </div>
                )}
                {saved && (
                    <div className="flex min-w-0 items-center gap-2 rounded-md border p-3 text-sm">
                        <FileText className="size-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">
                            {saved.name}
                        </span>
                        <Button size="icon" variant="ghost" asChild>
                            <a
                                href={saved.url}
                                aria-label={`Descargar ${title}`}
                            >
                                <Download />
                            </a>
                        </Button>
                    </div>
                )}
                <InputError message={clientError || error} />
            </CardContent>
        </Card>
    );
}
