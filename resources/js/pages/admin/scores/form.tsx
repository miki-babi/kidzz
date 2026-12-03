import { Head, Link, setLayoutProps, useForm } from '@inertiajs/react';
import {
    edit as editScore,
    index as scoresIndex,
    store as storeScore,
    update as updateScore,
} from '@/actions/App/Http/Controllers/Admin/ScoreController';
import UserSearchController from '@/actions/App/Http/Controllers/Admin/UserSearchController';
import { Combobox } from '@/components/admin/combobox';
import { Field } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { AdminScore, AdminUser } from '@/types/admin';

type ScoreFormData = {
    user_id: number | null;
    skill_id: number | null;
    score: number;
};

type SkillOption = {
    id: number;
    name: string;
};

export default function ScoreForm({
    score,
    skills,
    initialUser,
}: {
    score: AdminScore | null;
    skills: SkillOption[];
    initialUser: AdminUser | null;
}) {
    const editing = score !== null;

    setLayoutProps({
        breadcrumbs: [
            { title: 'Scores', href: scoresIndex.url() },
            {
                title: editing ? `Edit score #${score.id}` : 'New score',
                href: editing ? editScore.url(score.id) : '#',
            },
        ],
    });

    const { data, setData, post, put, processing, errors } =
        useForm<ScoreFormData>({
            user_id: score?.user_id ?? null,
            skill_id: score?.skill_id ?? null,
            score: score?.score ?? 0,
        });

    function submit(event: React.FormEvent) {
        event.preventDefault();

        if (editing) {
            put(updateScore.url(score.id), { preserveScroll: true });
        } else {
            post(storeScore.url());
        }
    }

    return (
        <>
            <Head title={editing ? `Edit score #${score.id}` : 'New score'} />

            <div className="mx-auto max-w-2xl">
                <h1 className="mb-6 text-xl font-bold">
                    {editing ? `Edit score #${score.id}` : 'New score'}
                </h1>

                <form onSubmit={submit} className="space-y-5">
                    <Field label="User" error={errors.user_id}>
                        <Combobox<AdminUser>
                            onChange={(id) => setData('user_id', id)}
                            searchUrl={UserSearchController.url()}
                            responseKey="users"
                            display={(user) => `${user.name} (${user.email})`}
                            placeholder="Search users…"
                            initialSelection={initialUser}
                        />
                    </Field>

                    <Field label="Skill" error={errors.skill_id}>
                        <Select
                            value={
                                data.skill_id !== null
                                    ? String(data.skill_id)
                                    : undefined
                            }
                            onValueChange={(value) =>
                                setData('skill_id', Number(value))
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select a skill" />
                            </SelectTrigger>
                            <SelectContent>
                                {skills.map((skill) => (
                                    <SelectItem
                                        key={skill.id}
                                        value={String(skill.id)}
                                    >
                                        {skill.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>

                    <Field label="Score" error={errors.score} htmlFor="score">
                        <Input
                            id="score"
                            type="number"
                            value={data.score}
                            onChange={(event) =>
                                setData('score', Number(event.target.value))
                            }
                            required
                        />
                    </Field>

                    <div className="flex items-center gap-2 pt-2">
                        <Button type="submit" disabled={processing}>
                            {processing
                                ? 'Saving…'
                                : editing
                                  ? 'Save score'
                                  : 'Create score'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={scoresIndex.url()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
