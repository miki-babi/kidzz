import { AlertCircle, CheckCircle2, LoaderCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type {
    ShadingDefinitionRegion,
    ValidationResult,
} from '@/types/shading';

type ShadingFeedbackProps = {
    result: ValidationResult | null;
    regions: ShadingDefinitionRegion[];
    selectedRegionKey: string | null;
    loading: boolean;
    checking: boolean;
    error: string | null;
};

export function ShadingFeedback({
    result,
    regions,
    selectedRegionKey,
    loading,
    checking,
    error,
}: ShadingFeedbackProps) {
    const { t } = useTranslation();
    const regionsByKey = new Map(regions.map((region) => [region.key, region]));
    const failedRegions =
        result?.regions.filter((region) => !region.passed) ?? [];
    const selectedRegion = selectedRegionKey
        ? regionsByKey.get(selectedRegionKey)
        : null;

    let announcement = selectedRegion
        ? t('shading_selected_region_feedback', {
              region: selectedRegion.name,
          })
        : t('shading_select_region_feedback');

    if (loading) {
        announcement = t('shading_loading_feedback');
    } else if (checking) {
        announcement = t('shading_checking_feedback');
    } else if (error) {
        announcement = error;
    } else if (result?.completed) {
        announcement = t('shading_success_feedback', {
            score: result.score,
        });
    } else if (result) {
        announcement = t('shading_try_again_feedback', {
            count: failedRegions.length,
        });
    }

    return (
        <section
            aria-live="polite"
            aria-atomic="true"
            className={`rounded-3xl border-2 px-4 py-3 shadow-[0_4px_0_rgba(30,58,95,0.1)] ${
                error
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : result?.completed
                      ? 'border-green-300 bg-green-50 text-green-900'
                      : result
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : 'border-white/75 bg-white/90 text-[#1E3A5F]'
            }`}
        >
            <div className="flex items-center gap-2 font-black">
                {loading || checking ? (
                    <LoaderCircle
                        className="size-5 shrink-0 motion-safe:animate-spin"
                        aria-hidden="true"
                    />
                ) : error || (result && !result.completed) ? (
                    <AlertCircle
                        className="size-5 shrink-0"
                        aria-hidden="true"
                    />
                ) : result?.completed ? (
                    <CheckCircle2
                        className="size-5 shrink-0"
                        aria-hidden="true"
                    />
                ) : null}
                <p>{announcement}</p>
            </div>

            {!loading && !checking && !error && failedRegions.length > 0 && (
                <ul
                    className="mt-2 grid gap-1 text-sm font-bold sm:grid-cols-2"
                    aria-label={t('shading_failed_regions')}
                >
                    {failedRegions.map((aggregate) => {
                        const region = regionsByKey.get(aggregate.regionKey);
                        const name = region?.name ?? aggregate.regionKey;
                        const message = !aggregate.coveragePassed
                            ? t('shading_region_needs_more', {
                                  region: name,
                                  coverage: Math.round(
                                      aggregate.coverage * 100,
                                  ),
                              })
                            : t('shading_region_wrong_color', {
                                  region: name,
                              });

                        return (
                            <li
                                key={aggregate.regionKey}
                                className="rounded-xl bg-white/70 px-3 py-2"
                            >
                                {message}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
