import ShadingAttemptController from './ShadingAttemptController'
import ShadingBuilderController from './ShadingBuilderController'
import ShadingArtworkController from './ShadingArtworkController'
import ShadingReferenceController from './ShadingReferenceController'
import ShadingVoiceController from './ShadingVoiceController'
import ShadingDraftController from './ShadingDraftController'
import ShadingPublishController from './ShadingPublishController'
const Shading = {
    ShadingAttemptController: Object.assign(ShadingAttemptController, ShadingAttemptController),
ShadingBuilderController: Object.assign(ShadingBuilderController, ShadingBuilderController),
ShadingArtworkController: Object.assign(ShadingArtworkController, ShadingArtworkController),
ShadingReferenceController: Object.assign(ShadingReferenceController, ShadingReferenceController),
ShadingVoiceController: Object.assign(ShadingVoiceController, ShadingVoiceController),
ShadingDraftController: Object.assign(ShadingDraftController, ShadingDraftController),
ShadingPublishController: Object.assign(ShadingPublishController, ShadingPublishController),
}

export default Shading