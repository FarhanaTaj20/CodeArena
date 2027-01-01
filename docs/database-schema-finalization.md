# CodeArena Database Schema Finalization

## Status

Phase 1 — Database Architecture

Status: Schema refinement in progress.

## 1. Architecture Decisions

- PostgreSQL is the primary database.
- UUID identifiers will be used.
- Timestamps will be stored consistently in UTC.
- SQLAlchemy will manage ORM relationships.
- Alembic will manage schema migrations.
- Redis will be used for caching and background task brokering.
- PostgreSQL remains the authoritative source of application data.

## 2. Additional Tables

The following tables supplement the initial database design:

### problem_examples
Public examples displayed on problem pages.

### submission_events
Records submission lifecycle changes.

### contest_schedule_runs
Tracks automated contest generation attempts and execution results.

### contest_problem_snapshots
Preserves problem content and scoring configuration used in contests.

### user_problem_progress
Tracks each user's solving progress for individual problems.

### discussion_bookmarks
Allows users to bookmark discussions.

### user_preferences
Stores application and display preferences.

### account_reports
Tracks reported user accounts.

### outbox_events
Stores important events transactionally for reliable background delivery.

## 3. Important Relationships

- One user has one user profile.
- One user can connect multiple authentication accounts.
- One user can have multiple sessions.
- One problem can have multiple topics.
- One problem can have multiple public examples.
- One problem can have multiple hidden and visible test cases.
- One user can create multiple submissions.
- One submission can have multiple execution attempts.
- One submission can have multiple test results.
- One contest can contain multiple problems.
- One contest can have multiple registrations.
- One contest can have multiple standings.
- One discussion can have multiple comments.
- One AI conversation can have multiple messages.

## 4. Integrity Constraints

- Unique normalized usernames and emails.
- Unique OAuth provider identities.
- Unique contest registrations per user.
- Unique problem-topic associations.
- Unique contest-problem associations.
- Unique vote per user and target.
- Valid foreign key relationships.
- Non-negative contest scores.
- Valid contest date ranges.
- Unique execution attempt numbers per submission.
- Appropriate database indexes.

## 5. Data Integrity and Reliability

- Use transactions for operations affecting multiple records.
- Use idempotency controls for background tasks.
- Prevent duplicate contest score updates.
- Preserve submission and contest history.
- Use appropriate deletion policies.
- Use transactional outbox processing for reliable event delivery.
- Prevent public access to hidden test cases.
- Maintain auditable administrative operations.

## 6. Contest History

Contest participation and scoring must remain historically consistent.

Problem content and contest scoring configuration must be snapshotted or versioned when required.

Changing a problem after a contest has been published must not silently alter historical contest results.

## 7. Leaderboard Integrity

Contest standings and global rankings must use authoritative database records.

Redis may cache leaderboard responses but must not become the authoritative ranking database.

Rating updates must be transactional and idempotent.

## 8. Implementation Rules

Before creating database tables:

1. Finalize entity relationships.
2. Finalize primary keys and foreign keys.
3. Finalize unique constraints.
4. Finalize indexes.
5. Finalize deletion and retention policies.
6. Review authentication relationships.
7. Review contest scoring relationships.
8. Review submission evaluation relationships.

## 9. Completion Criteria

The database design will be considered finalized after the complete entity relationship model, constraints, indexes and migration strategy have been reviewed.

No database implementation is claimed to be complete at this stage.
