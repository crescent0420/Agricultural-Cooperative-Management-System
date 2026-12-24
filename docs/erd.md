# ACMS entity-relationship diagram

Generated from the real database: every Flyway migration was applied to PostgreSQL, and the tables, columns, primary
keys (PK), foreign keys (FK) and unique keys (UK) were read back from the database catalog. The diagram therefore
shows exactly what the migrations create: 29 tables and 52 foreign keys.

| File | Content |
|---|---|
| `erd-core.png` / `erd-core.svg` | **Core domain** (below): every table and every business relationship |
| `erd-full.png` / `erd-full.svg` | **Complete**: also the 17 "who did it" links to `app_users` (`created_by`, `confirmed_by`, `published_by`...) |
| `erd-core.mmd` / `erd-full.mmd` | The Mermaid sources of both |

Reading the lines: `||` exactly one, `|o` zero or one, `o{` zero or more. A unique foreign key is one-to-one
(one result and one permit per enrolment, at most one farmer profile per account).

## Core domain

```mermaid
erDiagram
    districts |o--o{ app_users : "district_id"
    farmers |o--o| app_users : "farmer_id"
    enrolments ||--o| collection_permits : "enrolment_id"
    farmers ||--o{ collection_permits : "farmer_id"
    contribution_obligations ||--o{ contribution_adjustments : "obligation_id"
    farmers ||--o{ contribution_obligations : "farmer_id"
    seasons ||--o{ contribution_obligations : "season_id"
    districts ||--o{ cooperatives : "district_id"
    districts ||--o{ crop_programmes : "district_id"
    provinces |o--o{ districts : "province_id"
    profile_pictures |o--o| app_users : "picture_id"
    app_users ||--o{ email_verification_tokens : "user_id"
    app_users ||--o{ role_requests : "user_id"
    app_users |o--o{ role_requests : "decided_by"
    districts |o--o{ role_requests : "district_id"
    app_users ||--o{ demo_links : "created_by"
    app_users ||--o{ password_reset_tokens : "user_id"
    seasons ||--o{ enrolment_windows : "season_id"
    farmers ||--o{ enrolments : "farmer_id"
    programme_offerings ||--o{ enrolments : "offering_id"
    farmers ||--o{ farmer_trainings : "farmer_id"
    trainings ||--o{ farmer_trainings : "training_id"
    cooperatives ||--o{ farmers : "cooperative_id"
    enrolments ||--o| inspection_results : "enrolment_id"
    inspections ||--o{ inspection_scores : "inspection_id"
    inspection_results ||--o{ inspection_scores : "result_id"
    programme_offerings ||--o{ inspections : "offering_id"
    contribution_obligations ||--o{ payments : "obligation_id"
    app_users ||--o{ programme_offerings : "field_officer_id"
    crop_programmes ||--o{ programme_offerings : "programme_id"
    seasons ||--o{ programme_offerings : "season_id"
    crop_programmes ||--o{ programme_prerequisites : "programme_id"
    trainings ||--o{ programme_prerequisites : "training_id"
    inspections ||--o{ result_corrections : "inspection_id"
    inspection_results ||--o{ result_corrections : "result_id"
    app_users {
        bigint id PK
        varchar username UK
        varchar full_name
        varchar password_hash
        varchar role
        boolean enabled
        timestamptz created_at
        timestamptz updated_at
        timestamptz password_changed_at
        bigint district_id FK
        bigint farmer_id FK,UK
        bigint token_version
        varchar email UK
        boolean email_verified
        boolean must_change_password
        bigint picture_id FK,UK
    }
    audit_log {
        bigint id PK
        timestamptz occurred_at
        varchar event_type
        boolean success
        bigint actor_user_id
        varchar actor_username
        varchar target_type
        bigint target_id
        varchar details
        varchar ip_address
        timestamptz created_at
        timestamptz updated_at
    }
    collection_permits {
        bigint id PK
        varchar permit_number UK
        bigint enrolment_id FK,UK
        bigint farmer_id FK
        bigint issued_by FK
        timestamptz issued_at
        timestamptz created_at
        timestamptz updated_at
    }
    contribution_adjustments {
        bigint id PK
        bigint obligation_id FK
        numeric old_amount
        numeric new_amount
        varchar reason
        bigint adjusted_by FK
        timestamptz adjusted_at
        timestamptz created_at
        timestamptz updated_at
    }
    contribution_obligations {
        bigint id PK
        bigint farmer_id FK
        bigint season_id FK
        numeric amount_due
        bigint created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    cooperatives {
        bigint id PK
        varchar name
        bigint district_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    crop_programmes {
        bigint id PK
        varchar name
        bigint district_id FK
        timestamptz created_at
        timestamptz updated_at
    }
    districts {
        bigint id PK
        varchar name
        timestamptz created_at
        timestamptz updated_at
        bigint province_id FK
    }
    email_verification_tokens {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK
        varchar new_email
        timestamptz expires_at
        timestamptz used_at
        timestamptz created_at
        timestamptz updated_at
    }
    profile_pictures {
        bigint id PK
        bytea content
        timestamptz created_at
        timestamptz updated_at
    }
    role_requests {
        bigint id PK
        bigint user_id FK
        varchar previous_role
        varchar requested_role
        bigint district_id FK
        varchar reason
        varchar status
        bigint decided_by FK
        timestamptz decided_at
        varchar denial_reason
        bigint version
        timestamptz created_at
        timestamptz updated_at
    }
    demo_links {
        bigint id PK
        varchar label
        varchar token_hash UK
        timestamptz expires_at
        timestamptz turned_off_at
        int times_opened
        timestamptz last_opened_at
        bigint created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    password_reset_tokens {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK
        timestamptz expires_at
        timestamptz used_at
        timestamptz created_at
        timestamptz updated_at
    }
    enrolment_windows {
        bigint id PK
        bigint season_id FK
        varchar status
        timestamptz opened_at
        bigint opened_by FK
        timestamptz closed_at
        bigint closed_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    enrolments {
        bigint id PK
        bigint offering_id FK
        bigint farmer_id FK
        varchar status
        numeric hectares
        timestamptz enrolled_at
        bigint enrolled_by FK
        timestamptz cancelled_at
        bigint cancelled_by FK
        varchar cancellation_reason
        timestamptz created_at
        timestamptz updated_at
    }
    farmer_trainings {
        bigint id PK
        bigint farmer_id FK
        bigint training_id FK
        date completed_on
        timestamptz recorded_at
        bigint recorded_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    farmers {
        bigint id PK
        varchar membership_number UK
        varchar national_id UK
        varchar full_name
        varchar phone_number
        bigint cooperative_id FK
        varchar status
        timestamptz created_at
        timestamptz updated_at
        bigint version
    }
    grading_bands {
        bigint id PK
        varchar grade
        numeric min_score UK
        varchar description
        timestamptz created_at
        timestamptz updated_at
    }
    inspection_results {
        bigint id PK
        bigint enrolment_id FK,UK
        varchar status
        numeric final_score
        varchar grade
        bigint created_by FK
        bigint submitted_by FK
        timestamptz submitted_at
        bigint published_by FK
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }
    inspection_scores {
        bigint id PK
        bigint result_id FK
        bigint inspection_id FK
        numeric score
        bigint entered_by FK
        timestamptz entered_at
        timestamptz created_at
        timestamptz updated_at
    }
    inspections {
        bigint id PK
        bigint offering_id FK
        varchar name
        numeric max_score
        numeric weight
        bigint created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    payments {
        bigint id PK
        bigint obligation_id FK
        varchar transaction_reference UK
        numeric amount
        varchar method
        varchar status
        varchar provider_reference UK
        bigint requested_by FK
        timestamptz requested_at
        bigint confirmed_by FK
        timestamptz confirmed_at
        bigint failed_by FK
        timestamptz failed_at
        varchar failure_reason
        timestamptz created_at
        timestamptz updated_at
    }
    permit_attempts {
        bigint id PK
        bigint enrolment_id
        bigint farmer_id
        bigint user_id
        varchar username
        varchar outcome
        varchar reason
        bigint permit_id
        timestamptz attempted_at
        timestamptz created_at
        timestamptz updated_at
    }
    programme_offerings {
        bigint id PK
        bigint programme_id FK
        bigint season_id FK
        bigint field_officer_id FK
        numeric hectares_per_participant
        int max_participants
        int enrolled_count
        timestamptz created_at
        timestamptz updated_at
    }
    programme_prerequisites {
        bigint programme_id PK,FK
        bigint training_id PK,FK
    }
    provinces {
        bigint id PK
        varchar name
        timestamptz created_at
        timestamptz updated_at
    }
    result_corrections {
        bigint id PK
        bigint result_id FK
        bigint inspection_id FK
        numeric original_score
        numeric corrected_score
        numeric original_final_score
        numeric corrected_final_score
        varchar original_grade
        varchar corrected_grade
        varchar reason
        bigint corrected_by FK
        timestamptz corrected_at
        timestamptz created_at
        timestamptz updated_at
    }
    seasons {
        bigint id PK
        varchar name
        date starts_on
        date ends_on
        numeric max_land_hectares
        date distribution_date
        timestamptz created_at
        timestamptz updated_at
    }
    trainings {
        bigint id PK
        varchar name
        timestamptz created_at
        timestamptz updated_at
    }
```

## How the tables group

| Area | Tables | Notes |
|---|---|---|
| Geography and structure | `provinces`, `districts`, `cooperatives`, `crop_programmes`, `trainings`, `programme_prerequisites` | The 5 provinces and 30 districts of Rwanda are seeded by a migration. A district's farmers are those of its cooperatives. |
| People | `farmers`, `farmer_trainings`, `app_users`, `email_verification_tokens`, `password_reset_tokens`, `profile_pictures`, `role_requests`, `demo_links` | `farmers.membership_number` and `national_id` are unique. A user account is linked to a district (Field Officer, District Agronomist) or to one farmer (Farmer), never both (check constraint). A profile picture is a small row of its own, so reading an account never loads it. At most one *waiting* role request per user (partial unique index); decided ones are kept. A demo link keeps only the hash of its token. |
| Seasons and enrolment | `seasons`, `enrolment_windows`, `programme_offerings`, `enrolments` | At most one *open* window per season (partial unique index); the window history is kept. `enrolled_count` cannot exceed `max_participants` (check constraint). |
| Money | `contribution_obligations`, `contribution_adjustments`, `payments` | One obligation per farmer and season. `transaction_reference` is unique, which makes a repeated payment request harmless. Every change of an amount is recorded as an adjustment row (old and new value, reason, who, when). |
| Quality | `inspections`, `inspection_results`, `inspection_scores`, `result_corrections`, `grading_bands` | One result per enrolment. Published scores change only through a correction row that keeps the original values. |
| Permits | `collection_permits`, `permit_attempts` | One permit per enrolment, with a unique random number. |
| Security | `audit_log` | Logins, refusals and every important change. |

## Deliberate design choices visible in the diagram

* **Tables without foreign keys:** `audit_log` and `permit_attempts` store plain ids on purpose. They must also record
  attempts that refer to a record that does not exist or belongs to someone else, and they are written in their own
  transaction, so they never wait for a locked row.
* **Nothing important is deleted:** triggers refuse to update or delete payments (apart from their confirmation),
  contribution adjustments, published results and corrections, permits and permit attempts, even with direct SQL.
  Farmers are never deleted either: they change status (Active, Suspended, Withdrawn, Retired).
* **Who did it:** every record of a change keeps the user (`created_by`, `confirmed_by`, `published_by`...) and the
  time. These links are in `erd-full`.
