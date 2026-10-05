import InputError from '@/Components/InputError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import federations from '@/routes/federations';
import history from '@/routes/federations/history';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

type PreviewRow = {
    sheet: string;
    row: number;
    values: Record<string, string | null>;
    action: 'error' | 'skip' | 'insert';
    errors: string[];
    warnings: string[];
};
export default function HistoryPreview({
    federation,
    import: batch,
}: {
    federation: { id: number; acronym: string };
    import: {
        id: string;
        filename: string;
        status: string;
        payload: {
            rows: PreviewRow[];
            total: number;
            errors: number;
            insert: number;
            skip: number;
        };
    };
}) {
    const [page, setPage] = useState(0);
    const [errorsOnly, setErrorsOnly] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const form = useForm({});
    const rows = errorsOnly
        ? batch.payload.rows.filter((row) => row.errors.length)
        : batch.payload.rows;
    const pages = Math.max(1, Math.ceil(rows.length / 25));
    const errors = form.errors as Record<string, string>;
    return (
        <AppLayout title="Vista previa de historial">
            <Head title="Vista previa de historial" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Button variant="ghost" asChild>
                    <Link href={federations.annualReport.url(federation.id)}>
                        Volver al informe
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-semibold">
                        Vista previa · {federation.acronym}
                    </h2>
                    <p className="text-muted-foreground mt-1 break-words">
                        {batch.filename}
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Badge variant="secondary">
                        {batch.payload.total} filas
                    </Badge>
                    <Badge variant="secondary">
                        {batch.payload.insert} por insertar
                    </Badge>
                    <Badge variant="secondary">
                        {batch.payload.skip} duplicados idénticos omitidos
                    </Badge>
                    <Badge
                        variant={
                            batch.payload.errors ? 'destructive' : 'secondary'
                        }
                    >
                        {batch.payload.errors} filas con errores
                    </Badge>
                </div>
                {batch.status === 'confirmed' ? (
                    <p role="status" className="bg-card rounded-lg border p-4">
                        Importación completada. Los registros ya están
                        disponibles en el historial y en el informe anual.
                    </p>
                ) : (
                    <>
                        <p className="text-muted-foreground text-sm">
                            Todavía no se ha insertado información deportiva. Si
                            hay errores, corrige el archivo y vuelve a subirlo.
                            Revisa los expedientes nuevos antes de confirmar.
                        </p>
                        <Button
                            disabled={
                                form.processing || batch.payload.errors > 0
                            }
                            onClick={() => setConfirming(true)}
                        >
                            Confirmar importación
                        </Button>
                    </>
                )}
                <InputError message={errors.import} />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                        variant="outline"
                        onClick={() => {
                            setErrorsOnly((v) => !v);
                            setPage(0);
                        }}
                    >
                        {errorsOnly
                            ? 'Ver todas las filas'
                            : 'Ver solo errores'}
                    </Button>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            disabled={page === 0}
                            onClick={() => setPage((p) => p - 1)}
                        >
                            Anterior
                        </Button>
                        <span className="text-sm">
                            {page + 1} / {pages}
                        </span>
                        <Button
                            variant="outline"
                            disabled={page + 1 >= pages}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Siguiente
                        </Button>
                    </div>
                </div>
                <ul className="space-y-4">
                    {rows.slice(page * 25, (page + 1) * 25).map((row) => (
                        <li
                            key={`${row.sheet}-${row.row}`}
                            className="bg-card space-y-3 rounded-lg border p-4"
                        >
                            <div className="flex flex-wrap justify-between gap-2">
                                <strong>
                                    {row.sheet} · Fila {row.row} ·{' '}
                                    {row.values.anio}
                                </strong>
                                <Badge
                                    variant={
                                        row.errors.length
                                            ? 'destructive'
                                            : 'secondary'
                                    }
                                >
                                    {row.action === 'error'
                                        ? 'Bloqueada'
                                        : row.action === 'skip'
                                          ? 'Ya registrada'
                                          : 'Nueva'}
                                </Badge>
                            </div>
                            <p className="text-sm">
                                {row.values.nombres} {row.values.apellidos}{' '}
                                {row.values.atleta_id
                                    ? `· ID ${row.values.atleta_id}`
                                    : ''}{' '}
                                {row.values.clave_atleta
                                    ? `· Clave ${row.values.clave_atleta}`
                                    : ''}
                            </p>
                            <dl className="grid gap-2 text-sm sm:grid-cols-3">
                                {Object.entries(row.values)
                                    .filter(([, value]) => value !== null)
                                    .map(([key, value]) => (
                                        <div key={key}>
                                            <dt className="text-muted-foreground">
                                                {key.replaceAll('_', ' ')}
                                            </dt>
                                            <dd className="break-words whitespace-pre-wrap">
                                                {value}
                                            </dd>
                                        </div>
                                    ))}
                            </dl>
                            {row.errors.map((error, index) => (
                                <p
                                    className="text-destructive text-sm"
                                    key={`error-${index}`}
                                >
                                    {error}
                                </p>
                            ))}
                            {row.warnings.map((warning, index) => (
                                <p
                                    className="text-muted-foreground text-sm"
                                    key={`warning-${index}`}
                                >
                                    {warning}
                                </p>
                            ))}
                        </li>
                    ))}
                </ul>
                {rows.length === 0 && (
                    <p className="text-muted-foreground">
                        Sin filas en esta selección.
                    </p>
                )}
                <Dialog
                    open={confirming}
                    onOpenChange={(v) => {
                        if (!form.processing) setConfirming(v);
                    }}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirmar carga histórica</DialogTitle>
                            <DialogDescription>
                                Se insertarán {batch.payload.insert} registros
                                para {federation.acronym}, incluyendo los nuevos
                                expedientes indicados en la vista previa. Los
                                duplicados idénticos se omitirán.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end gap-3">
                            <Button
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setConfirming(false)}
                            >
                                Volver a revisar
                            </Button>
                            <Button
                                disabled={form.processing}
                                onClick={() =>
                                    form.post(
                                        history.confirm.url({
                                            federation: federation.id,
                                            import: batch.id,
                                        }),
                                        {
                                            onFinish: () =>
                                                setConfirming(false),
                                        },
                                    )
                                }
                            >
                                {form.processing
                                    ? 'Importando…'
                                    : 'Insertar historial'}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
