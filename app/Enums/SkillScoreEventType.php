<?php

namespace App\Enums;

enum SkillScoreEventType: string
{
    case Onboarding = 'onboarding';
    case Award = 'award';
    case Regression = 'regression';
}
