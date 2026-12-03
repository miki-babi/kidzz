import { Head, Link, setLayoutProps, useForm } from '@inertiajs/react';
import {
    edit as editSkill,
    index as skillsIndex,
    store as storeSkill,
    update as updateSkill,
} from '@/actions/App/Http/Controllers/Admin/SkillController';
import { Field } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AdminSkill } from '@/types/admin';

type SkillFormData = {
    name: string;
    slug: string;
    description: string;
    category: string;
    max_score: number;
    is_active: boolean;
    is_scored: boolean;
};

export default function SkillForm({ skill }: { skill: AdminSkill | null }) {
    const editing = skill !== null;

    setLayoutProps({
        breadcrumbs: [
            { title: 'Skills', href: skillsIndex.url() },
            {
                title: editing ? `Edit ${skill.name}` : 'New skill',
                href: editing ? editSkill.url(skill.id) : '#',
            },
        ],
    });

    const { data, setData, post, put, processing, errors } =
        useForm<SkillFormData>({
            name: skill?.name ?? '',
            slug: skill?.slug ?? '',
            description: skill?.description ?? '',
            category: skill?.category ?? '',
            max_score: skill?.max_score ?? 3,
            is_active: skill?.is_active ?? true,
            is_scored: skill?.is_scored ?? true,
        });

    function submit(event: React.FormEvent) {
        event.preventDefault();

        if (editing) {
            put(updateSkill.url(skill.id), { preserveScroll: true });
        } else {
            post(storeSkill.url());
        }
    }

    return (
        <>
            <Head title={editing ? `Edit ${skill.name}` : 'New skill'} />

            <div className="mx-auto max-w-2xl">
                <h1 className="mb-6 text-xl font-bold">
                    {editing ? `Edit ${skill.name}` : 'New skill'}
                </h1>

                <form onSubmit={submit} className="space-y-5">
                    <Field label="Name" error={errors.name} htmlFor="name">
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            required
                        />
                    </Field>

                    <Field
                        label="Slug"
                        error={errors.slug}
                        htmlFor="slug"
                        helperText="Stable identifier used by game configs and the mobile app."
                    >
                        <Input
                            id="slug"
                            value={data.slug}
                            onChange={(event) =>
                                setData('slug', event.target.value)
                            }
                            required
                        />
                    </Field>

                    <Field
                        label="Description"
                        error={errors.description}
                        htmlFor="description"
                    >
                        <textarea
                            id="description"
                            value={data.description}
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                            rows={3}
                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                        />
                    </Field>

                    <Field
                        label="Category"
                        error={errors.category}
                        htmlFor="category"
                    >
                        <Input
                            id="category"
                            value={data.category}
                            onChange={(event) =>
                                setData('category', event.target.value)
                            }
                            required
                        />
                    </Field>

                    <Field
                        label="Max score"
                        error={errors.max_score}
                        htmlFor="max_score"
                    >
                        <Input
                            id="max_score"
                            type="number"
                            min={0}
                            value={data.max_score}
                            onChange={(event) =>
                                setData('max_score', Number(event.target.value))
                            }
                            required
                        />
                    </Field>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="is_scored"
                                checked={data.is_scored}
                                onCheckedChange={(checked) =>
                                    setData('is_scored', checked === true)
                                }
                            />
                            <Label htmlFor="is_scored">Scored</Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="is_active"
                                checked={data.is_active}
                                onCheckedChange={(checked) =>
                                    setData('is_active', checked === true)
                                }
                            />
                            <Label htmlFor="is_active">Active</Label>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                        <Button type="submit" disabled={processing}>
                            {processing
                                ? 'Saving…'
                                : editing
                                  ? 'Save skill'
                                  : 'Create skill'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={skillsIndex.url()}>Cancel</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
