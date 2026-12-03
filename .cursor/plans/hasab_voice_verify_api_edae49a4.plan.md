---
name: Hasab voice verify API
overview: Configure the already-installed Hasab-AI SDK and add a Sanctum API endpoint that accepts a Flutter audio clip plus the intended phrase, transcribes it, and returns yes/no.
todos:
  - id: setup-config
    content: Publish hasabai config, add env keys, create config/voice.php and rate limiter
    status: completed
  - id: hasab-wrapper
    content: Add SpeechToText contract + HasabSpeechToText + SpokenPhraseMatcher + VerifySpokenPhrase action
    status: completed
  - id: api-endpoint
    content: Add form request, controller, and POST /api/voice/verify behind existing API middleware
    status: completed
  - id: tests
    content: Write unit and feature tests with a mocked SpeechToText implementation
    status: completed
isProject: false
---

# Hasab voice verification API

The [axumoss/hasab-ai](https://github.com/axumOSS/hasab-ai) package is already required in [`composer.json`](composer.json) (`^0.1.0`) and auto-discovered. What is missing is config/token wiring and an API that Flutter can call.

You chose **verify only**: Flutter sends audio + intended text; Laravel transcribes with Hasab and replies yes/no. TTS is out of scope.

```mermaid
sequenceDiagram
    participant Flutter
    participant Api as Laravel_API
    participant Hasab as Hasab_AI
    Flutter->>Api: POST /api/voice/verify (audio + intended_text)
    Api->>Hasab: transcribe upload
    Hasab-->>Api: transcribed text
    Api->>Api: normalize and compare
    Api-->>Flutter: match yes or no
```

## Setup

- Publish the package config to [`config/hasabai.php`](config/hasabai.php) (`token`, `base_url`).
- Add `HASABAI_TOKEN=` (and optional `HASABAI_BASE_URL`) to [`.env.example`](.env.example). You will add the real token to `.env` locally from [hasab.co](https://hasab.co).
- Add app config [`config/voice.php`](config/voice.php) for upload size, allowed mimes, rate limit, and match threshold (default **80** similar-text percent so speech-delay kids are not forced into exact matches).

## Backend design

Follow existing action + form-request patterns. Wrap Hasab behind a contract so tests do not hit the network (the SDK uses raw Guzzle, so `Http::fake()` cannot intercept it).

New files:

- [`app/Contracts/SpeechToText.php`](app/Contracts/SpeechToText.php) — `transcribe(string $path, string $language): string`
- [`app/Services/HasabSpeechToText.php`](app/Services/HasabSpeechToText.php) — calls `Transcription::upload()`, then reads `text` or `transcription` from the JSON
- [`app/Support/SpokenPhraseMatcher.php`](app/Support/SpokenPhraseMatcher.php) — NFC + lowercase + collapse whitespace + strip punctuation (including Ethiopic), then exact match or similarity >= threshold
- [`app/Actions/Voice/VerifySpokenPhrase.php`](app/Actions/Voice/VerifySpokenPhrase.php) — store audio on the local disk, transcribe, compare, **delete the file** (do not keep kids’ recordings)
- [`app/Http/Requests/Api/VerifySpokenPhraseRequest.php`](app/Http/Requests/Api/VerifySpokenPhraseRequest.php)
- [`app/Http/Controllers/Api/VoiceVerificationController.php`](app/Http/Controllers/Api/VoiceVerificationController.php)

Language mapping for Flutter: `am`/`amh` → `amh`, `en`/`eng` → `eng`, plus `orm` and `tir`. Default `amh`.

Route in [`routes/api.php`](routes/api.php), next to other play APIs:

```php
Route::post('/voice/verify', [VoiceVerificationController::class, 'store'])
    ->middleware('throttle:voice-verify');
```

Inside the same `auth:sanctum` + `EnsureApiOnboarded` + `EnsureApiPlayAccess` group so parental controls still apply.

Register `throttle:voice-verify` in [`app/Providers/AppServiceProvider.php`](app/Providers/AppServiceProvider.php) (same style as `shading-uploads`).

**Request (multipart):** `audio` (mp3/wav/m4a/aac/ogg/webm, max ~10MB), `intended_text`, optional `language`.

**Response:**

```json
{ "match": "yes", "matched": true, "heard": "ሰላም" }
```

`heard` is the transcribed text so Flutter can debug. Hasab failures become **502** with a generic message (log the real error).

## Tests

- Unit: matcher (exact, fuzzy, Amharic, punctuation).
- Feature [`tests/Feature/Api/VoiceVerificationTest.php`](tests/Feature/Api/VoiceVerificationTest.php): mock `SpeechToText`, upload a fake audio file, cover match / no-match / validation / unauthenticated / Hasab exception.

Do not call the live Hasab API in tests.
