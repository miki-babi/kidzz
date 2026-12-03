export type Point = {
    x: number;
    y: number;
};

export type TracingStroke = {
    id: string;
    width: number;
    waypoints: Point[];
};

export type TracingVoice = {
    en: string | null;
    am: string | null;
};

export type TracingRound = {
    id: string;
    label: string;
    voice?: TracingVoice | null;
    artworkUrl: string | null;
    artworkPath?: string | null;
    width: number;
    height: number;
    viewBox: [number, number, number, number];
    strokes: TracingStroke[];
};

export type TracingPlayConfig = {
    gameVersionId: number;
    version: number;
    settings: {
        hitRadius?: number;
    };
    rounds: TracingRound[];
};

export type TracingBuilderRound = {
    id: string;
    label: string;
    sortOrder: number;
    voice: TracingVoice | null;
    width: number | null;
    height: number | null;
    originalArtworkUrl: string | null;
    previewArtworkUrl: string | null;
    thumbnailUrl: string | null;
    originalArtworkPath: string | null;
    previewArtworkPath: string | null;
    thumbnailPath: string | null;
    strokes: TracingStroke[];
};

export type TracingBuilderDraft = {
    id: number;
    version: number;
    revision: number;
    state: string;
    settings: {
        hitRadius: number;
    };
    rounds: TracingBuilderRound[];
};

export type TracingBuilderPayload = {
    game: {
        id: number;
        name: string;
        routePath: string;
        engine: string;
        status: string;
        level: number;
    };
    draft: TracingBuilderDraft;
};

export function waypointsToPath(waypoints: Point[]): string {
    if (waypoints.length === 0) {
        return '';
    }

    return waypoints
        .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`)
        .join(' ');
}

export function createRoundId(): string {
    return `round_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`;
}

export function createStrokeId(): string {
    return `stroke_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`;
}
