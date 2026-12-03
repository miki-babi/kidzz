import uploads from './uploads'
import users from './users'
import skills from './skills'
import scores from './scores'
import games from './games'
import onboardingQuestions from './onboarding-questions'
import appAudio from './app-audio'
const admin = {
    uploads: Object.assign(uploads, uploads),
users: Object.assign(users, users),
skills: Object.assign(skills, skills),
scores: Object.assign(scores, scores),
games: Object.assign(games, games),
onboardingQuestions: Object.assign(onboardingQuestions, onboardingQuestions),
appAudio: Object.assign(appAudio, appAudio),
}

export default admin