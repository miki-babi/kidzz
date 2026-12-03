import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import {
    create as createScore,
    destroy as destroyScore,
    edit as editScore,
    index as scoresIndex,
} from '@/actions/App/Http/Controllers/Admin/ScoreController';
import { DataTable } from '@/components/admin/data-table';
import { DeleteButton } from '@/components/admin/delete-button';
import { Button } from '@/components/ui/button';
import type { AdminScore, Paginated } from '@/types/admin';

type ScoresIndexProps = {
    scores: Paginated<AdminScore>;
    query: {
        q?: string;
        sort?: string;
        direction?: 'asc' | 'desc';
    };
};

export default function ScoresIndex({ scores, query }: ScoresIndexProps) {
    setLayoutProps({
        breadcrumbs: [{ title: 'Scores', href: scoresIndex.url() }],
    });

    return (
        <>
            <Head title="Scores" />

            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold">Scores</h1>
                    <p className="text-sm text-muted-foreground">
                        Per-user skill scores driving game recommendations.
                    </p>
                </div>
                <Button asChild>
                    <Link href={createScore.url()}>
                        <Plus className="size-4" />
                        New score
                    </Link>
                </Button>
            </div>

            <DataTable
                pagination={scores}
                baseUrl={scoresIndex.url()}
                query={query}
                searchPlaceholder="Search users or skills…"
                columns={[
                    {
                        key: 'user',
                        label: 'User',
                        render: (row) => row.user?.name ?? `#${row.user_id}`,
                    },
                    {
                        key: 'skill',
                        label: 'Skill',
                        render: (row) => row.skill?.name ?? `#${row.skill_id}`,
                    },
                    { key: 'score', label: 'Score', sortable: true },
                    {
                        key: 'created_at',
                        label: 'Created',
                        sortable: true,
                        render: (row) =>
                            row.created_at
                                ? new Date(row.created_at).toLocaleDateString()
                                : '—',
                    },
                    {
                        key: 'actions',
                        label: '',
                        className: 'w-20 text-right',
                        render: (row) => (
                            <div className="flex justify-end gap-1">
                                <Button
                                    asChild
                                    variant="ghost"
                                    size="icon"
                                    className="size-8"
                                >
                                    <Link href={editScore.url(row.id)}>
                                        <Pencil className="size-4" />
                                    </Link>
                                </Button>
                                <DeleteButton
                                    url={destroyScore.url(row.id)}
                                    label="this score"
                                />
                            </div>
                        ),
                    },
                ]}
            />
        </>
    );
}
