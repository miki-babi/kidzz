import AuthController from './AuthController'
import OnboardingController from './OnboardingController'
import AudioController from './AudioController'
import GameController from './GameController'
import ParentsController from './ParentsController'
import ParentalControlsController from './ParentalControlsController'
import VoiceVerificationController from './VoiceVerificationController'
const Api = {
    AuthController: Object.assign(AuthController, AuthController),
OnboardingController: Object.assign(OnboardingController, OnboardingController),
AudioController: Object.assign(AudioController, AudioController),
GameController: Object.assign(GameController, GameController),
ParentsController: Object.assign(ParentsController, ParentsController),
ParentalControlsController: Object.assign(ParentalControlsController, ParentalControlsController),
VoiceVerificationController: Object.assign(VoiceVerificationController, VoiceVerificationController),
}

export default Api