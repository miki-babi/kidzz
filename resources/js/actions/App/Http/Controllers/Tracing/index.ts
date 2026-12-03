import TracingBuilderController from './TracingBuilderController'
import TracingArtworkController from './TracingArtworkController'
import TracingVoiceController from './TracingVoiceController'
import TracingDraftController from './TracingDraftController'
import TracingPublishController from './TracingPublishController'
const Tracing = {
    TracingBuilderController: Object.assign(TracingBuilderController, TracingBuilderController),
TracingArtworkController: Object.assign(TracingArtworkController, TracingArtworkController),
TracingVoiceController: Object.assign(TracingVoiceController, TracingVoiceController),
TracingDraftController: Object.assign(TracingDraftController, TracingDraftController),
TracingPublishController: Object.assign(TracingPublishController, TracingPublishController),
}

export default Tracing