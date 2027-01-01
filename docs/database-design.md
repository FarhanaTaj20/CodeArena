# CodeArena Database Design

## 1. Database Configuration

- Database: PostgreSQL
- Database name: codearena_db
- Primary key strategy: UUID
- Timestamp standard: UTC
- ORM: SQLAlchemy
- Migration tool: Alembic

## 2. Identity Domain

### users
- id
- username
- email
- password_hash
- role
- account_status
- email_verified
- created_at
- updated_at

### user_profiles
- id
- user_id
- display_name
- bio
- avatar_url
- location
- website
- created_at
- updated_at

### auth_accounts
- id
- user_id
- provider
- provider_user_id
- provider_email
- created_at

### user_sessions
- id
- user_id
- refresh_token_hash
- expires_at
- revoked_at
- created_at

### email_verification_tokens
- id
- user_id
- token_hash
- expires_at
- used_at

### password_reset_tokens
- id
- user_id
- token_hash
- expires_at
- used_at

## 3. Problem Domain

### problems
- id
- title
- slug
- description
- difficulty
- constraints
- input_format
- output_format
- time_limit_ms
- memory_limit_mb
- editorial
- publication_status
- created_by
- created_at
- updated_at

### topics
- id
- name
- slug

### problem_topics
- problem_id
- topic_id

### problem_test_cases
- id
- problem_id
- input_data
- expected_output
- is_hidden
- display_order
- created_at

### programming_languages
- id
- name
- slug
- runtime_version
- enabled

### problem_languages
- problem_id
- language_id

## 4. Submission Domain

### submissions
- id
- user_id
- problem_id
- contest_id (nullable)
- language_id
- source_code
- status
- execution_time_ms
- memory_used_kb
- submitted_at
- completed_at

### submission_results
- id
- submission_id
- test_case_id
- status
- execution_time_ms
- memory_used_kb
- error_details

### execution_attempts
- id
- submission_id
- attempt_number
- worker_status
- started_at
- completed_at
- failure_reason

### code_drafts
- id
- user_id
- problem_id
- language_id
- source_code
- updated_at

## 5. Contest Domain

### contests
- id
- title
- slug
- description
- contest_type
- start_time
- end_time
- registration_start
- registration_end
- status
- created_by
- created_at

### contest_registrations
- id
- contest_id
- user_id
- registered_at

### contest_problems
- id
- contest_id
- problem_id
- points
- display_order

### contest_standings
- id
- contest_id
- user_id
- score
- penalty
- rank
- updated_at

### contest_schedule_configs
- id
- name
- recurrence_rule
- timezone
- enabled
- generation_rules
- next_run_at
- created_at
- updated_at

## 6. Ranking and Analytics

### user_ratings
- id
- user_id
- current_rating
- highest_rating
- updated_at

### rating_history
- id
- user_id
- contest_id
- previous_rating
- new_rating
- created_at

### user_statistics
- id
- user_id
- total_submissions
- accepted_submissions
- solved_count
- easy_solved
- medium_solved
- hard_solved
- current_streak
- longest_streak
- updated_at

### user_activity
- id
- user_id
- activity_date
- activity_count

## 7. Community Domain

### discussions
- id
- user_id
- title
- content
- topic_id
- status
- created_at
- updated_at

### comments
- id
- discussion_id
- user_id
- parent_comment_id
- content
- created_at
- updated_at

### votes
- id
- user_id
- discussion_id
- comment_id
- vote_type
- created_at

### reports
- id
- reporter_id
- target_type
- target_id
- reason
- status
- reviewed_by
- created_at

## 8. AI Domain

### ai_conversations
- id
- user_id
- title
- provider
- model
- created_at
- updated_at

### ai_messages
- id
- conversation_id
- role
- content
- created_at

### ai_usage_records
- id
- user_id
- conversation_id
- provider
- model
- input_tokens
- output_tokens
- status
- created_at

## 9. Notification Domain

### notifications
- id
- user_id
- title
- message
- notification_type
- is_read
- created_at

### notification_preferences
- id
- user_id
- email_enabled
- contest_notifications
- security_notifications
- updated_at

### email_jobs
- id
- user_id
- email_type
- status
- attempts
- created_at
- completed_at

## 10. Administration

### admin_audit_logs
- id
- admin_user_id
- action
- target_type
- target_id
- details
- created_at

### system_events
- id
- event_type
- severity
- description
- created_at

## 11. Database Integrity Rules

- Use UUID primary keys.
- Enforce unique usernames and normalized email addresses.
- Enforce unique OAuth provider identities.
- Prevent duplicate contest registrations.
- Prevent duplicate problem-topic associations.
- Prevent duplicate contest-problem associations.
- Prevent duplicate votes by the same user on the same target.
- Enforce valid foreign key relationships.
- Use appropriate indexes for frequently queried columns.
- Use database transactions for multi-step updates.
- Protect historical submission and contest records.
- Store timestamps consistently in UTC.
- Never expose hidden test case contents through public APIs.

## 12. Implementation Status

Status: Initial logical database design.

This document describes the proposed schema, not completed database implementation.

Exact SQLAlchemy models, constraints, indexes, relationships and Alembic migrations will be developed and tested before production use.
