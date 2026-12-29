import type { ResponsiveBones } from 'boneyard-js';
import { Skeleton } from 'boneyard-js/react';
import {
    createContext,
    useContext,
    useEffect,
    useLayoutEffect,
    useState,
    type CSSProperties,
    type ReactNode,
} from 'react';

const captures = import.meta.glob('../../bones/*.bones.json', {
    eager: true,
    import: 'default',
}) as Record<string, ResponsiveBones>;

const ReadyContext = createContext<((ready: boolean) => void) | null>(null);

export function usePanelReady(ready: boolean) {
    const report = useContext(ReadyContext);
    useLayoutEffect(() => {
        report?.(ready);
    }, [ready, report]);
}

export function ActivitySkeleton({
    name,
    loading,
    children,
}: {
    name: string;
    loading: boolean;
    children: ReactNode;
}) {
    const [width, setWidth] = useState(() =>
        typeof window === 'undefined' ? 0 : window.innerWidth,
    );
    useEffect(() => {
        const resize = () => setWidth(window.innerWidth);
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, []);
    const capture = captures[`../../bones/competition-${name}.bones.json`];
    const breakpoints = capture?.breakpoints;
    const sizes = Object.keys(breakpoints ?? {})
        .map(Number)
        .sort((a, b) => a - b);
    const selected =
        [...sizes].reverse().find((size) => width >= size) ?? sizes[0];
    const height = breakpoints?.[selected]?.height;
    return (
        <div
            style={
                {
                    '--activity-bones-height': `${height ?? 0}px`,
                } as CSSProperties
            }
        >
            <Skeleton
                name={`competition-${name}`}
                loading={loading}
                select="viewport"
                className={
                    loading ? 'min-h-(--activity-bones-height)' : undefined
                }
                color="#e5e5e5"
                darkColor="#2a2a2a"
                boneClass="motion-reduce:animate-none!"
                fallback={children}
            >
                {children}
            </Skeleton>
        </div>
    );
}

export function ActivityPanel({
    name,
    asynchronous = false,
    onReady,
    children,
}: {
    name: string;
    asynchronous?: boolean;
    onReady?: () => void;
    children: ReactNode;
}) {
    const [ready, setReady] = useState(!asynchronous);
    useLayoutEffect(() => {
        if (ready) onReady?.();
    }, [ready, onReady]);
    return (
        <ReadyContext.Provider value={setReady}>
            <div aria-busy={!ready || undefined}>
                {!ready && (
                    <p role="status" className="sr-only">
                        Cargando sección…
                    </p>
                )}
                <ActivitySkeleton name={name} loading={!ready}>
                    <div className="space-y-6">{children}</div>
                </ActivitySkeleton>
            </div>
        </ReadyContext.Provider>
    );
}
