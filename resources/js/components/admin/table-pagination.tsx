import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { pageWindow } from '@/lib/pagination';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types/admin';

/**
 * Footer for server-paginated tables and grids: result count, optional
 * page-size selector and compact numbered pagination.
 */
export function TablePagination<T>({
    pagination,
    onNavigate,
    pageSize,
    pageSizeOptions,
    onPageSizeChange,
}: {
    pagination: Paginated<T>;
    onNavigate: (params: { page?: number; per_page?: number }) => void;
    pageSize?: number;
    pageSizeOptions?: number[];
    onPageSizeChange?: (size: number) => void;
}) {
    const { current_page: currentPage, last_page: lastPage, total } = pagination;
    const from = total === 0 ? 0 : (currentPage - 1) * pagination.per_page + 1;
    const to = Math.min(total, currentPage * pagination.per_page);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <span className="tabular-nums">
                Showing <span className="font-medium text-foreground">{from}</span>
                –<span className="font-medium text-foreground">{to}</span> of{' '}
                <span className="font-medium text-foreground">{total}</span>
            </span>

            <div className="flex flex-wrap items-center gap-3">
                {pageSizeOptions && pageSizeOptions.length > 0 && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs">Rows</span>
                        <Select
                            value={String(pageSize ?? pagination.per_page)}
                            onValueChange={(value) => {
                                const size = Number(value);
                                if (onPageSizeChange) {
                                    onPageSizeChange(size);
                                } else {
                                    onNavigate({ per_page: size, page: undefined });
                                }
                            }}
                        >
                            <SelectTrigger
                                className="h-8 w-[4.5rem]"
                                aria-label="Rows per page"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map((size) => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {lastPage > 1 && (
                    <nav
                        className="flex items-center gap-0.5"
                        aria-label="Pagination"
                    >
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            disabled={currentPage <= 1}
                            onClick={() => onNavigate({ page: currentPage - 1 })}
                            aria-label="Previous page"
                        >
                            <ChevronLeft className="size-4" />
                        </Button>
                        {pageWindow(currentPage, lastPage).map((page, index) =>
                            page === 'ellipsis' ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="px-1 text-xs text-muted-foreground"
                                >
                                    …
                                </span>
                            ) : (
                                <Button
                                    key={page}
                                    type="button"
                                    variant={
                                        page === currentPage
                                            ? 'outline'
                                            : 'ghost'
                                    }
                                    size="icon"
                                    className={cn(
                                        'size-8 tabular-nums',
                                        page === currentPage &&
                                            'border-primary/40 bg-primary/10 font-semibold text-primary hover:bg-primary/15 hover:text-primary',
                                    )}
                                    aria-label={`Page ${page}`}
                                    aria-current={
                                        page === currentPage ? 'page' : undefined
                                    }
                                    onClick={() => onNavigate({ page })}
                                >
                                    {page}
                                </Button>
                            ),
                        )}
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            disabled={currentPage >= lastPage}
                            onClick={() => onNavigate({ page: currentPage + 1 })}
                            aria-label="Next page"
                        >
                            <ChevronRight className="size-4" />
                        </Button>
                    </nav>
                )}
            </div>
        </div>
    );
}
