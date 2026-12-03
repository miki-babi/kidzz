/**
 * Windowed page-number sequence for compact pagination, e.g.
 * `1 … 4 5 6 … 12` — always shows first/last page and a small
 * window around the current page. Single-page gaps are filled
 * with the page number instead of a wasteful ellipsis.
 */
export function pageWindow(
    current: number,
    last: number,
): (number | 'ellipsis')[] {
    if (last <= 7) {
        return Array.from({ length: last }, (_, index) => index + 1);
    }

    const candidates = new Set(
        [1, last, current - 1, current, current + 1].filter(
            (page) => page >= 1 && page <= last,
        ),
    );

    const sorted = [...candidates].sort((a, b) => a - b);
    const pages: (number | 'ellipsis')[] = [];
    let previous = 0;

    for (const page of sorted) {
        const gap = page - previous;

        if (previous !== 0) {
            if (gap === 2) {
                pages.push(previous + 1);
            } else if (gap > 2) {
                pages.push('ellipsis');
            }
        }

        pages.push(page);
        previous = page;
    }

    return pages;
}
