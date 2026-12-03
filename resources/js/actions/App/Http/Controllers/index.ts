import Api from './Api'
import Shading from './Shading'
import Auth from './Auth'
import OnboardingController from './OnboardingController'
import Tracing from './Tracing'
import ParentsController from './ParentsController'
import ParentalControlsController from './ParentalControlsController'
import DashboardController from './DashboardController'
import GameController from './GameController'
import DemoPaymentController from './DemoPaymentController'
import PaymentTrackingController from './PaymentTrackingController'
import Settings from './Settings'
import Admin from './Admin'
const Controllers = {
    Api: Object.assign(Api, Api),
Shading: Object.assign(Shading, Shading),
Auth: Object.assign(Auth, Auth),
OnboardingController: Object.assign(OnboardingController, OnboardingController),
Tracing: Object.assign(Tracing, Tracing),
ParentsController: Object.assign(ParentsController, ParentsController),
ParentalControlsController: Object.assign(ParentalControlsController, ParentalControlsController),
DashboardController: Object.assign(DashboardController, DashboardController),
GameController: Object.assign(GameController, GameController),
DemoPaymentController: Object.assign(DemoPaymentController, DemoPaymentController),
PaymentTrackingController: Object.assign(PaymentTrackingController, PaymentTrackingController),
Settings: Object.assign(Settings, Settings),
Admin: Object.assign(Admin, Admin),
}

export default Controllers