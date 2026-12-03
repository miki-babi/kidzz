import { FileUploadField } from '@/components/admin/file-upload-field';
import type { RoundVoice } from '@/types/admin';

/**
 * EN/AM voice clip pair used in every engine's rounds — replaces the
 * Filament voiceFileUpload helper. Uploads are instant with playback.
 */
export function VoiceUploads({
    value,
    onChange,
    enLabel = 'Voice (English)',
    amLabel = 'Voice (Amharic)',
    enError,
    amError,
}: {
    value: RoundVoice;
    onChange: (voice: RoundVoice) => void;
    enLabel?: string;
    amLabel?: string;
    enError?: string;
    amError?: string;
}) {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <div>
                <FileUploadField
                    type="voice"
                    label={enLabel}
                    value={value.en}
                    onChange={(path) => onChange({ ...value, en: path })}
                    helperText="MP3 played when this round starts in English."
                />
                {enError && (
                    <p className="mt-1 text-xs text-destructive">{enError}</p>
                )}
            </div>
            <div>
                <FileUploadField
                    type="voice"
                    label={amLabel}
                    value={value.am}
                    onChange={(path) => onChange({ ...value, am: path })}
                    helperText="MP3 played when this round starts in Amharic."
                />
                {amError && (
                    <p className="mt-1 text-xs text-destructive">{amError}</p>
                )}
            </div>
        </div>
    );
}
