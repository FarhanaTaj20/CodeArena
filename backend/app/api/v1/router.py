from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin,
    admin_contest_problems,
    admin_languages,
    admin_problems,
    admin_profile,
    admin_test_cases,
    analytics,
    auth,
    contests,
    health,
    languages,
    leaderboards,
    problems,
    profiles,
    statistics,
    submissions,
)

api_router = APIRouter()

# Health and authentication
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router)

# Student profiles
api_router.include_router(profiles.router)

# Admin management and analytics
api_router.include_router(admin.router)
api_router.include_router(admin_profile.router)
api_router.include_router(analytics.router)

# Programming languages
api_router.include_router(languages.router)
api_router.include_router(admin_languages.router)

# Problem management
api_router.include_router(problems.router)
api_router.include_router(admin_problems.router)
api_router.include_router(admin_test_cases.router)

# Student submissions
api_router.include_router(submissions.router)

# Contests
api_router.include_router(contests.router)
api_router.include_router(contests.admin_router)
api_router.include_router(admin_contest_problems.router)

# Leaderboards
api_router.include_router(leaderboards.router)

# Student statistics
api_router.include_router(statistics.router)