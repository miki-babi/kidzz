import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import {
    create as createQuestion,
    destroy as destroyQuestion,
    edit as editQuestion,
    index as questionsIndex,
} from '@/actions/App/Http/Controllers/Admin/OnboardingQuestionController';
import { DataTable } from '@/components/admin/data-table';
import { DeleteButton } from '@/components/admin/delete-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Paginated } from '@/types/admin';

type QuestionRow = {
    id: number;
    question: string;
    step_id: number;
    type: string | null;
    type_label: string | null;
    is_required: boolean;
    order: number;
    choices_count: number;
};

type Props = {
    questions: Paginated<QuestionRow>;
    query: {
        q?: string;
        sort?: string;
        direction?: 'asc' | 'desc';
    };
};

export default function OnboardingQuestionsIndex({ questions, query }: Props) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Onboarding Questions', href: questionsIndex.url() },
        ],
    });

    return (
        <>
            <Head title="Onboarding Questions" />

            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold">Onboarding Questions</h1>
                    <p className="text-sm text-muted-foreground">
                        Wizard steps and skill-scoring answers.
                    </p>
                </div>
                <Button asChild>
                    <Link href={createQuestion.url()}>
                        <Plus className="size-4" />
                        New question
                    </Link>
                </Button>
            </div>

            <DataTable
                pagination={questions}
                baseUrl={questionsIndex.url()}
                query={query}
                searchPlaceholder="Search questions…"
                columns={[
                    {
                        key: 'question',
                        label: 'Question',
                        render: (row) => (
                            <span className="line-clamp-2 max-w-md">
                                {row.question}
                            </span>
                        ),
                    },
                    { key: 'step_id', label: 'Step', sortable: true },
                    {
                        key: 'type',
                        label: 'Type',
                        sortable: true,
                        render: (row) => (
                            <Badge variant="outline">{row.type_label}</Badge>
                        ),
                    },
                    {
                        key: 'is_required',
                        label: 'Required',
                        render: (row) =>
                            row.is_required ? (
                                <Badge variant="default">Yes</Badge>
                            ) : (
                                <Badge variant="secondary">No</Badge>
                            ),
                    },
                    { key: 'order', label: 'Order', sortable: true },
                    {
                        key: 'choices_count',
                        label: 'Choices',
                        render: (row) => row.choices_count,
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
                                    <Link href={editQuestion.url(row.id)}>
                                        <Pencil className="size-4" />
                                    </Link>
                                </Button>
                                <DeleteButton
                                    url={destroyQuestion.url(row.id)}
                                    label="this question"
                                />
                            </div>
                        ),
                    },
                ]}
            />
        </>
    );
}
