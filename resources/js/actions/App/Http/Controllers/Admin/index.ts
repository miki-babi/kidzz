import AdminUploadController from './AdminUploadController'
import UserSearchController from './UserSearchController'
import SkillController from './SkillController'
import ScoreController from './ScoreController'
import GameController from './GameController'
import OnboardingQuestionController from './OnboardingQuestionController'
import AppAudioController from './AppAudioController'
const Admin = {
    AdminUploadController: Object.assign(AdminUploadController, AdminUploadController),
UserSearchController: Object.assign(UserSearchController, UserSearchController),
SkillController: Object.assign(SkillController, SkillController),
ScoreController: Object.assign(ScoreController, ScoreController),
GameController: Object.assign(GameController, GameController),
OnboardingQuestionController: Object.assign(OnboardingQuestionController, OnboardingQuestionController),
AppAudioController: Object.assign(AppAudioController, AppAudioController),
}

export default Admin