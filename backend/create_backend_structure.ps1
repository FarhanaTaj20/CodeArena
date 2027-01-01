
$ErrorActionPreference = "Stop"

# Run this script from the backend directory.
if (-not (Test-Path "app") -or -not (Test-Path "requirements.txt")) {
    Write-Host "ERROR: Run this script from the CodeArena backend directory." -ForegroundColor Red
    exit 1
}

$files = @(
    # Application entry and core
    "app/main.py",
    "app/core/constants.py",
    "app/core/exceptions.py",
    "app/core/logging.py",
    "app/core/security.py",
    "app/core/permissions.py",
    "app/core/rate_limiter.py",
    "app/core/dependencies.py",
    "app/core/lifespan.py",

    # Database
    "app/db/health.py",
    "app/db/seed.py",
    "app/db/types.py",

    # Models - Identity and authentication
    "app/models/user_profile.py",
    "app/models/password_credential.py",
    "app/models/auth_account.py",
    "app/models/user_session.py",
    "app/models/email_verification_token.py",
    "app/models/password_reset_token.py",

    # Models - Problems
    "app/models/problem.py",
    "app/models/topic.py",
    "app/models/problem_topic.py",
    "app/models/problem_example.py",
    "app/models/problem_test_case.py",
    "app/models/programming_language.py",
    "app/models/problem_language.py",

    # Models - Submissions and execution
    "app/models/submission.py",
    "app/models/submission_result.py",
    "app/models/execution_attempt.py",
    "app/models/submission_event.py",
    "app/models/code_draft.py",

    # Models - Contests and rankings
    "app/models/contest.py",
    "app/models/contest_registration.py",
    "app/models/contest_problem.py",
    "app/models/contest_standing.py",
    "app/models/contest_schedule_config.py",
    "app/models/contest_schedule_run.py",
    "app/models/contest_problem_snapshot.py",
    "app/models/user_rating.py",
    "app/models/rating_history.py",
    "app/models/user_statistics.py",
    "app/models/user_activity.py",
    "app/models/user_problem_progress.py",

    # Models - Community
    "app/models/discussion.py",
    "app/models/comment.py",
    "app/models/vote.py",
    "app/models/report.py",
    "app/models/discussion_bookmark.py",

    # Models - AI and notifications
    "app/models/ai_conversation.py",
    "app/models/ai_message.py",
    "app/models/ai_usage_record.py",
    "app/models/notification.py",
    "app/models/notification_preference.py",
    "app/models/email_job.py",

    # Models - Administration and system
    "app/models/admin_audit_log.py",
    "app/models/system_event.py",
    "app/models/user_preference.py",
    "app/models/outbox_event.py",

    # API
    "app/api/__init__.py",
    "app/api/v1/__init__.py",
    "app/api/v1/router.py",
    "app/api/v1/endpoints/health.py",
    "app/api/v1/endpoints/auth.py",
    "app/api/v1/endpoints/users.py",
    "app/api/v1/endpoints/profiles.py",
    "app/api/v1/endpoints/problems.py",
    "app/api/v1/endpoints/submissions.py",
    "app/api/v1/endpoints/contests.py",
    "app/api/v1/endpoints/leaderboards.py",
    "app/api/v1/endpoints/discussions.py",
    "app/api/v1/endpoints/comments.py",
    "app/api/v1/endpoints/ai.py",
    "app/api/v1/endpoints/notifications.py",
    "app/api/v1/endpoints/settings.py",
    "app/api/v1/endpoints/admin.py",
    "app/api/v1/endpoints/analytics.py",

    # Schemas
    "app/schemas/common.py",
    "app/schemas/auth.py",
    "app/schemas/user.py",
    "app/schemas/profile.py",
    "app/schemas/problem.py",
    "app/schemas/submission.py",
    "app/schemas/contest.py",
    "app/schemas/leaderboard.py",
    "app/schemas/discussion.py",
    "app/schemas/comment.py",
    "app/schemas/ai.py",
    "app/schemas/notification.py",
    "app/schemas/admin.py",
    "app/schemas/analytics.py",

    # Services
    "app/services/auth_service.py",
    "app/services/user_service.py",
    "app/services/profile_service.py",
    "app/services/email_service.py",
    "app/services/problem_service.py",
    "app/services/submission_service.py",
    "app/services/execution_service.py",
    "app/services/evaluation_service.py",
    "app/services/contest_service.py",
    "app/services/contest_scheduler_service.py",
    "app/services/rating_service.py",
    "app/services/leaderboard_service.py",
    "app/services/discussion_service.py",
    "app/services/ai_service.py",
    "app/services/notification_service.py",
    "app/services/admin_service.py",
    "app/services/analytics_service.py",
    "app/services/outbox_service.py",

    # Security
    "app/security/passwords.py",
    "app/security/tokens.py",
    "app/security/oauth.py",
    "app/security/csrf.py",
    "app/security/rbac.py",

    # Code execution engine
    "app/execution/engine.py",
    "app/execution/runner.py",
    "app/execution/sandbox.py",
    "app/execution/evaluator.py",
    "app/execution/resource_limits.py",
    "app/execution/languages.py",
    "app/execution/result_parser.py",

    # Background workers and tasks
    "app/workers/celery_app.py",
    "app/workers/tasks/__init__.py",
    "app/workers/tasks/submission_tasks.py",
    "app/workers/tasks/contest_tasks.py",
    "app/workers/tasks/email_tasks.py",
    "app/workers/tasks/notification_tasks.py",
    "app/workers/tasks/outbox_tasks.py",
    "app/workers/tasks/maintenance_tasks.py",

    # AI providers
    "app/ai/base.py",
    "app/ai/provider_factory.py",
    "app/ai/ollama_provider.py",
    "app/ai/context_builder.py",

    # WebSockets
    "app/websockets/manager.py",
    "app/websockets/events.py",

    # Utilities
    "app/utils/datetime.py",
    "app/utils/pagination.py",
    "app/utils/normalization.py",
    "app/utils/validators.py",
    "app/utils/responses.py",

    # Backend tests
    "tests/conftest.py",
    "tests/unit/test_security.py",
    "tests/unit/test_services.py",
    "tests/integration/test_database.py",
    "tests/integration/test_auth.py",
    "tests/api/test_health.py",
    "tests/api/test_users.py",
    "tests/api/test_problems.py",
    "tests/api/test_submissions.py",
    "tests/api/test_contests.py",
    "tests/security/test_authorization.py",
    "tests/security/test_rate_limiting.py",
    "tests/execution/test_sandbox.py",
    "tests/execution/test_evaluator.py",

    # Backend configuration and tooling
    "Dockerfile",
    ".dockerignore",
    "pytest.ini",
    "ruff.toml"
)

$created = 0
$preserved = 0

foreach ($file in $files) {
    $parent = Split-Path -Parent $file

    if ($parent -and -not (Test-Path $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }

    if (Test-Path $file) {
        Write-Host "PRESERVED: $file" -ForegroundColor Yellow
        $preserved++
    }
    else {
        New-Item -ItemType File -Path $file | Out-Null
        Write-Host "CREATED:   $file" -ForegroundColor Green
        $created++
    }
}

# Ensure Python package initialization files exist.
$appDirectories = Get-ChildItem "app" -Directory -Recurse

$packageDirectories = @("app") + @(
    $appDirectories | ForEach-Object {
        $_.FullName.Substring((Get-Location).Path.Length + 1)
    }
)

foreach ($directory in $packageDirectories) {
    $initFile = Join-Path $directory "__init__.py"

    if (-not (Test-Path $initFile)) {
        New-Item -ItemType File -Path $initFile | Out-Null
        Write-Host "CREATED:   $initFile" -ForegroundColor Green
        $created++
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CodeArena Backend Structure Complete" -ForegroundColor Cyan
Write-Host "Created files:   $created" -ForegroundColor Green
Write-Host "Preserved files: $preserved" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
