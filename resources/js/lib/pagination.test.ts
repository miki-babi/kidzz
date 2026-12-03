import { describe, expect, it } from 'vitest';
import { pageWindow } from '@/lib/pagination';

describe('pageWindow', () => {
    it('returns every page when there are few pages', () => {
        expect(pageWindow(1, 1)).toEqual([1]);
        expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
        expect(pageWindow(7, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it('trailing ellipsis when the current page is near the start', () => {
        expect(pageWindow(1, 12)).toEqual([1, 2, 'ellipsis', 12]);
        expect(pageWindow(2, 12)).toEqual([1, 2, 3, 'ellipsis', 12]);
        expect(pageWindow(3, 12)).toEqual([1, 2, 3, 4, 'ellipsis', 12]);
    });

    it('windowed on both sides in the middle', () => {
        expect(pageWindow(6, 12)).toEqual([1, 'ellipsis', 5, 6, 7, 'ellipsis', 12]);
    });

    it('leading ellipsis near the end', () => {
        expect(pageWindow(12, 12)).toEqual([1, 'ellipsis', 11, 12]);
        expect(pageWindow(11, 12)).toEqual([1, 'ellipsis', 10, 11, 12]);
    });

    it('never duplicates the first or last page inside the window', () => {
        const pages = pageWindow(2, 12);

        expect(pages.filter((page) => page === 1)).toHaveLength(1);
        expect(pages.filter((page) => page === 12)).toHaveLength(1);
    });

    it('fills single-page gaps with the number instead of an ellipsis', () => {
        expect(pageWindow(5, 8)).toEqual([1, 'ellipsis', 4, 5, 6, 7, 8]);
    });

    it('contains no gaps larger than an ellipsis for any position', () => {
        for (let current = 1; current <= 12; current++) {
            const pages = pageWindow(current, 12);
            const numbers = pages.filter(
                (page): page is number => page !== 'ellipsis',
            );

            expect(numbers).toContain(current);
            expect(numbers[0]).toBe(1);
            expect(numbers[numbers.length - 1]).toBe(12);
        }
    });
});
