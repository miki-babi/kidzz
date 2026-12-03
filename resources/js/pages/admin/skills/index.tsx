import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import {
    create as createSkill,
    destroy as destroySkill,
    edit as editSkill,
    index as skillsIndex,
} from '@/actions/App/Http/Controllers/Admin/SkillController';
import { DataTable } from '@/components/admin/data-table';
import { DeleteButton } from '@/components/admin/delete-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AdminSkill, Paginated } from '@/types/admin';

type SkillsIndexProps = {
    skills: Paginated<AdminSkill>;
    query: {
        q?: string;
        sort?: string;
        direction?: 'asc' | 'desc';
    };
};

export default function SkillsIndex({ skills, query }: SkillsIndexProps) {
    setLayoutProps({
        breadcrumbs: [{ title: 'Skills', href: skillsIndex.url() }],
    });

    return (
        <>
            <Head title="Skills" />

            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold">Skills</h1>
                    <p className="text-sm text-muted-foreground">
                        Scoring domains used across games and onboarding.
                    </p>
                </div>
                <Button asChild>
                    <Link href={createSkill.url()}>
                        <Plus className="size-4" />
                        New skill
                    </Link>
                </Button>
            </div>

            <DataTable
                pagination={skills}
                baseUrl={skillsIndex.url()}
                query={query}
                searchPlaceholder="Search skills…"
                columns={[
                    { key: 'name', label: 'Name', sortable: true },
                    { key: 'slug', label: 'Slug', sortable: true },
                    { key: 'category', label: 'Category', sortable: true },
                    { key: 'max_score', label: 'Max score', sortable: true },
                    {
                        key: 'is_scored',
                        label: 'Scored',
                        render: (row) =>
                            row.is_scored ? (
                                <Badge variant="default">Yes</Badge>
                            ) : (
                                <Badge variant="secondary">No</Badge>
                            ),
                    },
                    {
                        key: 'is_active',
                        label: 'Active',
                        render: (row) =>
                            row.is_active ? (
                                <Badge variant="default">Active</Badge>
                            ) : (
                                <Badge variant="secondary">Inactive</Badge>
                            ),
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
                                    <Link href={editSkill.url(row.id)}>
                                        <Pencil className="size-4" />
                                    </Link>
                                </Button>
                                <DeleteButton
                                    url={destroySkill.url(row.id)}
                                    label={`skill "${row.name}"`}
                                />
                            </div>
                        ),
                    },
                ]}
            />
        </>
    );
}
