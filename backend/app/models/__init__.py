
from app.db.base import Base

# Identity and authentication models
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.password_credential import PasswordCredential
from app.models.auth_account import AuthAccount
from app.models.user_session import UserSession
from app.models.email_verification_token import EmailVerificationToken
from app.models.password_reset_token import PasswordResetToken

# Problem management models
from app.models.problem import (
    Problem,
    ProblemDifficulty,
    ProblemStatus,
)
from app.models.topic import Topic
from app.models.problem_topic import ProblemTopic
from app.models.problem_example import ProblemExample
from app.models.problem_test_case import ProblemTestCase
from app.models.programming_language import ProgrammingLanguage
from app.models.problem_language import ProblemLanguage

# Submission management models
from app.models.submission import Submission, SubmissionStatus
from app.models.submission_result import SubmissionResult, SubmissionVerdict
from app.models.submission_test_result import (
    SubmissionTestResult,
    TestCaseVerdict,
)
from app.models.execution_attempt import (
    ExecutionAttempt,
    ExecutionAttemptStatus,
)
from app.models.submission_event import SubmissionEvent
from app.models.code_draft import CodeDraft

# Contest management models
from app.models.contest import (
    Contest,
    ContestStatus,
    ContestType,
)
from app.models.contest_registration import (
    ContestRegistration,
    ContestRegistrationStatus,
)
from app.models.contest_problem import ContestProblem
from app.models.contest_standing import ContestStanding
from app.models.contest_schedule_config import (
    ContestScheduleConfig,
    ContestRecurrence,
)
from app.models.contest_schedule_run import (
    ContestScheduleRun,
    ContestScheduleRunStatus,
)
from app.models.contest_problem_snapshot import ContestProblemSnapshot

# Ranking and statistics models
from app.models.user_rating import UserRating
from app.models.rating_history import RatingHistory
from app.models.user_statistics import UserStatistics
from app.models.user_activity import UserActivity
from app.models.user_problem_progress import (
    UserProblemProgress,
    ProblemProgressStatus,
)

# Community and discussion models
from app.models.discussion import (
    Discussion,
    DiscussionCategory,
    DiscussionStatus,
)
from app.models.comment import Comment, CommentStatus
from app.models.vote import Vote, VoteType
from app.models.report import (
    Report,
    ReportReason,
    ReportStatus,
)
from app.models.discussion_bookmark import DiscussionBookmark

# AI and conversation models
from app.models.ai_conversation import (
    AIConversation,
    AIConversationStatus,
)
from app.models.ai_message import (
    AIMessage,
    AIMessageRole,
)
from app.models.ai_usage_record import (
    AIUsageRecord,
    AIUsageStatus,
)

# Admin and system management models
from app.models.admin_audit_log import (
    AdminAuditAction,
    AdminAuditLog,
)
from app.models.system_event import (
    SystemEvent,
    SystemEventLevel,
)
from app.models.user_preference import UserPreference


__all__ = [
    "Base",

    # Identity and authentication
    "User",
    "UserProfile",
    "PasswordCredential",
    "AuthAccount",
    "UserSession",
    "EmailVerificationToken",
    "PasswordResetToken",

    # Problem management
    "Problem",
    "ProblemDifficulty",
    "ProblemStatus",
    "Topic",
    "ProblemTopic",
    "ProblemExample",
    "ProblemTestCase",
    "ProgrammingLanguage",
    "ProblemLanguage",

    # Submission management
    "Submission",
    "SubmissionStatus",
    "SubmissionResult",
    "SubmissionVerdict",
    "SubmissionTestResult",
    "TestCaseVerdict",
    "ExecutionAttempt",
    "ExecutionAttemptStatus",
    "SubmissionEvent",
    "CodeDraft",

    # Contest management
    "Contest",
    "ContestStatus",
    "ContestType",
    "ContestRegistration",
    "ContestRegistrationStatus",
    "ContestProblem",
    "ContestStanding",
    "ContestScheduleConfig",
    "ContestRecurrence",
    "ContestScheduleRun",
    "ContestScheduleRunStatus",
    "ContestProblemSnapshot",

    # Ranking and statistics
    "UserRating",
    "RatingHistory",
    "UserStatistics",
    "UserActivity",
    "UserProblemProgress",
    "ProblemProgressStatus",

    # Community and discussions
    "Discussion",
    "DiscussionCategory",
    "DiscussionStatus",
    "Comment",
    "CommentStatus",
    "Vote",
    "VoteType",
    "Report",
    "ReportReason",
    "ReportStatus",
    "DiscussionBookmark",

    # AI and conversations
    "AIConversation",
    "AIConversationStatus",
    "AIMessage",
    "AIMessageRole",
    "AIUsageRecord",
    "AIUsageStatus",

    # Admin and system management
    "AdminAuditAction",
    "AdminAuditLog",
    "SystemEvent",
    "SystemEventLevel",
    "UserPreference",
]
