<?php

namespace Database\Seeders\Support;

use Illuminate\Support\Facades\Storage;

class SeedStoryDemoAssets
{
    /**
     * Generate placeholder illustrations and narration clips for the sample story.
     *
     * @return array{
     *     thumbnail: string,
     *     config: array{pages: list<array{illustration: string, text: array{en: string, am: string}, voice: array{en: string, am: null}}>}
     * }
     */
    public function handle(): array
    {
        $disk = Storage::disk('public');
        $pages = $this->pages();
        $seeded = [];

        foreach ($pages as $index => $page) {
            $number = $index + 1;
            $imagePath = "games/story/seed/page-{$number}.png";
            $voicePath = "games/voice/seed/page-{$number}-en.wav";

            $illustration = $this->createIllustration(
                $page['label'],
                $page['bg'],
                $page['accent'],
                $number,
            );
            $disk->put($imagePath, $this->encodePng($illustration));
            imagedestroy($illustration);

            $absoluteVoice = $disk->path($voicePath);
            $this->ensureDirectory(dirname($absoluteVoice));

            if (! $this->synthesizeSpeech($page['en'], $absoluteVoice)) {
                $disk->put($voicePath, $this->countdownWav());
            }

            $seeded[] = [
                'illustration' => $imagePath,
                'text' => [
                    'en' => $page['en'],
                    'am' => '',
                ],
                'voice' => [
                    'en' => $voicePath,
                    'am' => null,
                ],
            ];
        }

        $thumb = $this->createIllustration('Bathroom Story', [246, 208, 212], [124, 92, 180], 1);
        $thumbnailPath = 'games/story/seed/thumb.png';
        $disk->put($thumbnailPath, $this->encodePng($thumb));
        imagedestroy($thumb);

        return [
            'thumbnail' => $thumbnailPath,
            'config' => [
                'pages' => $seeded,
            ],
        ];
    }

    /**
     * @return list<array{label: string, en: string, bg: array{0: int, 1: int, 2: int}, accent: array{0: int, 1: int, 2: int}}>
     */
    private function pages(): array
    {
        return [
            [
                'label' => 'Bathroom',
                'en' => 'Everybody uses the bathroom every single day.',
                'bg' => [246, 208, 212],
                'accent' => [96, 165, 250],
            ],
            [
                'label' => 'I go too',
                'en' => 'I use the bathroom too because I do not want to go potty in my underwear.',
                'bg' => [255, 228, 196],
                'accent' => [239, 68, 68],
            ],
            [
                'label' => 'Wash hands',
                'en' => 'When I am done, I wash my hands with soap and water.',
                'bg' => [196, 230, 245],
                'accent' => [34, 197, 94],
            ],
        ];
    }

    /**
     * @param  array{0: int, 1: int, 2: int}  $bg
     * @param  array{0: int, 1: int, 2: int}  $accent
     */
    private function createIllustration(string $label, array $bg, array $accent, int $page): \GdImage
    {
        $width = 960;
        $height = 720;
        $image = imagecreatetruecolor($width, $height);
        $background = imagecolorallocate($image, $bg[0], $bg[1], $bg[2]);
        $accentColor = imagecolorallocate($image, $accent[0], $accent[1], $accent[2]);
        $white = imagecolorallocate($image, 255, 255, 255);
        $ink = imagecolorallocate($image, 74, 74, 74);

        imagefilledrectangle($image, 0, 0, $width - 1, $height - 1, $background);
        imagefilledellipse($image, 480, 310, 280, 280, $accentColor);
        imagefilledellipse($image, 480, 310, 180, 180, $white);
        imagestring($image, 5, 430, 298, "Page {$page}", $ink);
        imagestring($image, 5, (int) max(20, 480 - (strlen($label) * 4)), 480, $label, $ink);

        return $image;
    }

    private function encodePng(\GdImage $image): string
    {
        ob_start();
        imagepng($image);

        return (string) ob_get_clean();
    }

    private function synthesizeSpeech(string $text, string $absolutePath): bool
    {
        if (PHP_OS_FAMILY !== 'Windows') {
            return false;
        }

        $escapedText = str_replace("'", "''", $text);
        $escapedPath = str_replace("'", "''", str_replace('\\', '/', $absolutePath));
        $script = <<<PS
Add-Type -AssemblyName System.Speech
\$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
\$synth.Rate = -1
\$synth.SetOutputToWaveFile('{$escapedPath}')
\$synth.Speak('{$escapedText}')
\$synth.Dispose()
PS;

        $tmp = tempnam(sys_get_temp_dir(), 'tts').'.ps1';
        file_put_contents($tmp, $script);
        $command = 'powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File '.escapeshellarg($tmp);
        exec($command, $output, $code);
        @unlink($tmp);

        return $code === 0 && is_file($absolutePath) && filesize($absolutePath) > 44;
    }

    private function countdownWav(): string
    {
        $sampleRate = 22050;
        $beeps = [660, 550, 440];
        $samples = [];

        foreach ($beeps as $freq) {
            $this->appendTone($samples, $sampleRate, $freq, 0.35, 0.45);
            $this->appendSilence($samples, $sampleRate, 0.18);
        }

        $this->appendTone($samples, $sampleRate, 880, 0.55, 0.4);

        return $this->packWav($samples, $sampleRate);
    }

    /**
     * @param  list<int>  $samples
     */
    private function appendTone(array &$samples, int $sampleRate, int $freq, float $seconds, float $volume): void
    {
        $count = (int) round($sampleRate * $seconds);

        for ($i = 0; $i < $count; $i++) {
            $envelope = sin(M_PI * ($i / max(1, $count - 1)));
            $samples[] = (int) round(32767 * $volume * $envelope * sin(2 * M_PI * $freq * ($i / $sampleRate)));
        }
    }

    /**
     * @param  list<int>  $samples
     */
    private function appendSilence(array &$samples, int $sampleRate, float $seconds): void
    {
        $count = (int) round($sampleRate * $seconds);

        for ($i = 0; $i < $count; $i++) {
            $samples[] = 0;
        }
    }

    /**
     * @param  list<int>  $samples
     */
    private function packWav(array $samples, int $sampleRate): string
    {
        $dataSize = count($samples) * 2;
        $header = pack('N', 0x52494646) // RIFF
            .pack('V', 36 + $dataSize)
            .pack('N', 0x57415645) // WAVE
            .pack('N', 0x666D7420) // fmt
            .pack('V', 16)
            .pack('v', 1)
            .pack('v', 1)
            .pack('V', $sampleRate)
            .pack('V', $sampleRate * 2)
            .pack('v', 2)
            .pack('v', 16)
            .pack('N', 0x64617461) // data
            .pack('V', $dataSize);

        $pcm = '';

        foreach ($samples as $sample) {
            $pcm .= pack('v', $sample & 0xFFFF);
        }

        return $header.$pcm;
    }

    private function ensureDirectory(string $directory): void
    {
        if (! is_dir($directory)) {
            mkdir($directory, 0777, true);
        }
    }
}
