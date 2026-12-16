export type HexColor = string;

export type Rgb = {
    r: number;
    g: number;
    b: number;
};

export type Point = {
    x: number;
    y: number;
};

export type PolygonCommand = {
    type: 'polygon';
    points: Point[];
};

export type StrokeCommand = {
    type: 'paint' | 'erase';
    points: Point[];
    brushSize: number;
};

export type RegionCommand = PolygonCommand | StrokeCommand;

export type EditorRegion = {
    key: string;
    name: string;
    maskColor: HexColor;
    targetColor: HexColor;
    required: boolean;
    requiredCoverage: number;
    colorTolerance: number;
    hint: string | null;
    points: number;
    sortOrder: number;
    commands: RegionCommand[];
};

export type ShadingSettings = {
    allowUndo: boolean;
    allowEraser: boolean;
    allowHints: boolean;
    palette: HexColor[];
    brushSizes: number[];
    defaultBrushSize: number;
};

export type ShadingRewards = {
    starThresholds: [number, number, number];
};

export type ShadingDefinitionRegion = {
    key: string;
    name: string;
    maskColor: HexColor;
    targetColor: HexColor;
    required: boolean;
    requiredCoverage: number;
    colorTolerance: number;
    hint: string | null;
    points: number;
    sortOrder: number;
    pixelCount: number;
    bounds: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
    };
};

export type ShadingDefinition = {
    version: number;
    gameVersionId?: number;
    width: number;
    height: number;
    artworkUrl: string;
    maskUrl: string;
    regions: ShadingDefinitionRegion[];
    settings: ShadingSettings;
    rewards: ShadingRewards;
};

export type RegionPixelAggregate = {
    regionKey: string;
    paintedPixels: number;
    totalPixels: number;
    coverage: number;
    meanColorDistance: number;
    colorAccuracy: number;
    coveragePassed: boolean;
    colorPassed: boolean;
    passed: boolean;
};

export type ValidationResult = {
    regions: RegionPixelAggregate[];
    score: number;
    stars: number;
    completed: boolean;
    overallCoverage: number;
    overallColorAccuracy: number;
    outOfBoundsPercentage: number;
    outsidePaintedPixels: number;
    totalPaintedPixels: number;
};

/**
 * The bounded validation summary that may leave the browser.
 * Raw pixels, drawing commands, and unbounded pixel counts stay client-side.
 */
export type ShadingRegionResultSummary = {
    regionKey: string;
    coverage: number;
    colorAccuracy: number;
    passed: boolean;
};

export type ShadingGameResultSummary = {
    passed: boolean;
    stars: 0 | 1 | 2 | 3;
    overallCoverage: number;
    overallColorAccuracy: number;
    outOfBoundsPercentage: number;
    regions: ShadingRegionResultSummary[];
};

export type AttemptCheckPayload = {
    idempotencyKey: string;
    durationMs: number;
    hintCount: number;
    undoCount: number;
    redoCount: number;
    checkSequence: number;
    passed: boolean;
    score: number;
    stars: number;
    overallCoverage: number;
    overallColorAccuracy: number;
    outOfBoundsPercentage: number;
    regions: Array<{
        regionKey: string;
        coverage: number;
        colorAccuracy: number;
        passed: boolean;
    }>;
};

export type BuilderMode = 'artwork' | 'regions' | 'rules' | 'rewards' | 'voice';

export type LocalizedVoiceClip = {
    en: string | null;
    am: string | null;
};

export type ShadingVoicePayload = {
    instruction: LocalizedVoiceClip;
    success: LocalizedVoiceClip;
    prompts: Record<string, LocalizedVoiceClip>;
};

export type BuilderTool = 'select' | 'polygon' | 'brush' | 'eraser' | 'pan';

export type MaskWorkerRequest =
    | {
          type: 'generate-mask';
          requestId: string;
          width: number;
          height: number;
          regions: Array<{
              key: string;
              maskColor: HexColor;
              commands: RegionCommand[];
          }>;
      }
    | {
          type: 'cancel';
          requestId: string;
      };

export type MaskWorkerResponse =
    | {
          type: 'progress';
          requestId: string;
          progress: number;
      }
    | {
          type: 'mask';
          requestId: string;
          width: number;
          height: number;
          rgba: ArrayBuffer;
          overlaps: Array<{
              regionA: string;
              regionB: string;
              pixelCount: number;
          }>;
          regionPixelCounts: Record<string, number>;
      }
    | {
          type: 'error';
          requestId: string;
          message: string;
      };

export type ValidationWorkerRequest = {
    type: 'validate';
    requestId: string;
    width: number;
    height: number;
    maskRgba: ArrayBuffer;
    drawingRgba: ArrayBuffer;
    regions: ShadingDefinitionRegion[];
    rewards: ShadingRewards;
};

export type ValidationWorkerResponse =
    | {
          type: 'progress';
          requestId: string;
          progress: number;
      }
    | {
          type: 'result';
          requestId: string;
          result: ValidationResult;
      }
    | {
          type: 'error';
          requestId: string;
          message: string;
      };

export type ShadingBuilderPayload = {
    game: {
        id: number;
        name: string;
        routePath: string;
        engine: 'shading';
        status: string;
        level: number;
        voice: ShadingVoicePayload;
    };
    draft: {
        id: number;
        version: number;
        revision: number;
        state: 'draft' | 'published';
        width: number | null;
        height: number | null;
        originalArtworkUrl: string | null;
        previewArtworkUrl: string | null;
        thumbnailUrl: string | null;
        maskUrl: string | null;
        referenceImageUrl: string | null;
        editorState: {
            regions: EditorRegion[];
        };
        /**
         * Region metadata from game_regions. Editor geometry lives in
         * editorState; these rows supply maskColor and scoring rules.
         */
        regions: Array<
            Omit<ShadingDefinitionRegion, 'bounds'> & {
                bounds: ShadingDefinitionRegion['bounds'] | null;
            }
        >;
        settings: ShadingSettings;
        rewards: ShadingRewards;
        difficultyScore: number | null;
        difficultyLevel: number | null;
    };
};
