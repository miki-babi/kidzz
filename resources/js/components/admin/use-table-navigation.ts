import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

export type TableQuery = {
    q?: string;
    sort?: string;
    direction?: 'asc' | 'desc';
    page?: number;
    [key: string]: unknown;
};

/**
 * Shared server-driven table navigation: every state change round-trips
 * through the query string so list state is bookmarkable and survives
 * Inertia visits. Tracks loading (for skeletons) and network/HTTP errors
 * (for the error state) around each visit.
 *
 * The latest query object is read through a ref, so navigations fired
 * from stale closures (e.g. a debounced search) never re-apply filters
 * that have since been cleared.
 */
export function useTableNavigation(baseUrl: string, query: TableQuery) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const pendingParams = useRef<TableQuery>({});
    const queryRef = useRef(query);

    useEffect(() => {
        queryRef.current = query;
    }, [query]);

    const navigate = useCallback(
        (params: TableQuery) => {
            const merged: TableQuery = { ...queryRef.current, ...params };

            for (const key of Object.keys(merged)) {
                if (
                    merged[key] === undefined ||
                    merged[key] === null ||
                    merged[key] === ''
                ) {
                    delete merged[key];
                }
            }

            pendingParams.current = params;
            setError(null);
            setLoading(true);

            router.get(baseUrl, merged as Record<string, string | number>, {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setLoading(false),
            });
        },
        [baseUrl],
    );

    // Surface network / non-Inertia failures as an inline error state.
    useEffect(() => {
        const offNetwork = router.on('networkError', () => {
            setLoading(false);
            setError('Could not reach the server. Check your connection.');
        });
        const offHttp = router.on('httpException', () => {
            setLoading(false);
            setError('The server returned an unexpected response.');
        });

        return () => {
            offNetwork();
            offHttp();
        };
    }, []);

    const retry = useCallback(() => {
        navigate(pendingParams.current);
    }, [navigate]);

    return {
        navigate,
        loading,
        error,
        retry,
        clearError: () => setError(null),
        queryRef,
    };
}
