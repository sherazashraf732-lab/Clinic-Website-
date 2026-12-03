-- Northfield Agents — schema
-- Postgres / Supabase. Plain SQL, no ORM. Every table carries clinic_id.
--
-- Safety invariant: `orders` never stores result text. Only status, dates and the
-- lab's own flag. No agent may read a result body because none exists.

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

create type staff_role as enum ('owner', 'clinician', 'front_desk', 'billing');
create type appointment_status as enum ('scheduled', 'confirmed', 'checked_in', 'completed', 'no_show', 'cancelled');
create type appointment_source as enum ('web', 'phone', 'agent');
create type order_kind as enum ('lab', 'imaging', 'referral');
create type order_status as enum ('ordered', 'sent', 'scheduled', 'result_received', 'reviewed', 'closed', 'cancelled');
create type lab_flag as enum ('normal', 'abnormal', 'critical');
create type invoice_status as enum ('draft', 'open', 'paid', 'void');
create type consent_type as enum ('sms', 'email', 'family_share', 'treatment_form');
create type message_channel as enum ('sms', 'email', 'fax');
create type message_direction as enum ('out', 'in');
create type message_status as enum ('queued', 'sent', 'delivered', 'failed', 'blocked');
create type task_priority as enum ('low', 'normal', 'high', 'urgent');
create type task_status as enum ('open', 'done', 'dismissed');
create type agent_key as enum ('scheduler', 'journey', 'noshow', 'revenue', 'summary');
create type run_status as enum ('running', 'success', 'failed');
create type finding_severity as enum ('info', 'warn', 'high', 'urgent');
create type finding_status as enum ('open', 'actioned', 'resolved', 'dismissed');
create type approval_action as enum ('send_message', 'send_status_request', 'correct_invoice_line', 'offer_slot', 'staff_call');
create type approval_status as enum ('pending', 'approved', 'edited', 'rejected', 'expired');
create type actor_type as enum ('user', 'agent', 'system');

create table clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  timezone text not null default 'America/Chicago',
  address text not null default '',
  phone text not null default '',
  hours jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  clinic_id uuid not null references clinics (id) on delete cascade,
  full_name text not null,
  role staff_role not null default 'front_desk',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table clinicians (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  profile_id uuid references profiles (id) on delete set null,
  name text not null,
  credentials text not null default '',
  specialty text not null default 'Family Medicine',
  color text not null default '#1D3A33',
  accepts_new boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table schedules (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  clinician_id uuid not null references clinicians (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  slot_minutes smallint not null default 20 check (slot_minutes between 5 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  dob date not null,
  phone text not null,
  email text not null,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'es')),
  insurance_carrier text not null default '',
  member_id_last4 text not null default '',
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  patient_id uuid not null references patients (id) on delete cascade,
  clinician_id uuid not null references clinicians (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  type text not null default 'Follow-up',
  reason text not null default '',
  status appointment_status not null default 'scheduled',
  source appointment_source not null default 'web',
  reference text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, reference),
  constraint appointment_time_order check (ends_at > starts_at),
  -- one clinician can never be double-booked
  constraint no_double_booking exclude using gist (
    clinician_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status not in ('cancelled', 'no_show'))
);

create table waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  patient_id uuid not null references patients (id) on delete cascade,
  clinician_id uuid references clinicians (id) on delete set null,
  earliest timestamptz not null,
  latest timestamptz not null,
  notes text not null default '',
  status text not null default 'waiting' check (status in ('waiting', 'offered', 'booked', 'expired', 'removed')),
  offered_appointment_id uuid references appointments (id) on delete set null,
  offer_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table visits (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  appointment_id uuid not null references appointments (id) on delete cascade,
  completed_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes >= 0),
  visit_type text not null default 'Follow-up',
  em_level text not null default '99213',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  patient_id uuid not null references patients (id) on delete cascade,
  visit_id uuid references visits (id) on delete set null,
  ordering_clinician_id uuid not null references clinicians (id) on delete restrict,
  kind order_kind not null,
  description text not null,
  receiving_facility text not null default '',
  receiving_contact text not null default '',
  ordered_at timestamptz not null default now(),
  expected_by timestamptz not null,
  status order_status not null default 'ordered',
  result_received_at timestamptz,
  reviewed_at timestamptz,
  lab_flag lab_flag,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table follow_ups (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  patient_id uuid not null references patients (id) on delete cascade,
  visit_id uuid references visits (id) on delete set null,
  due_on date not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'scheduled', 'done', 'dismissed')),
  linked_appointment_id uuid references appointments (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table invoices (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  visit_id uuid not null references visits (id) on delete cascade,
  patient_id uuid not null references patients (id) on delete cascade,
  status invoice_status not null default 'open',
  total_cents integer not null default 0,
  balance_cents integer not null default 0,
  issued_at timestamptz not null default now(),
  due_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table invoice_lines (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  invoice_id uuid not null references invoices (id) on delete cascade,
  cpt_code text,
  icd10_codes text[] not null default '{}',
  units integer not null default 1,
  amount_cents integer not null default 0,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  invoice_id uuid not null references invoices (id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  paid_at timestamptz not null default now(),
  method text not null default 'Card',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table consents (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  patient_id uuid not null references patients (id) on delete cascade,
  type consent_type not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  source text not null default 'portal',
  document_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table message_templates (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  key text not null,
  channel message_channel not null default 'sms' check (channel in ('sms', 'email')),
  language text not null default 'en' check (language in ('en', 'es')),
  subject text,
  body text not null,
  approved_by uuid references profiles (id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, key, language)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  patient_id uuid references patients (id) on delete set null,
  "to" text not null,
  channel message_channel not null,
  direction message_direction not null,
  body text not null,
  status message_status not null default 'queued',
  block_reason text,
  template_key text,
  agent_run_id uuid,
  approval_id uuid,
  scheduled_for timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table routing_rules (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  created_by uuid not null references profiles (id) on delete cascade,
  name text not null,
  condition jsonb not null default '{}'::jsonb,
  action jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  assigned_role staff_role not null default 'front_desk',
  assigned_profile_id uuid references profiles (id) on delete set null,
  title text not null,
  detail text not null default '',
  priority task_priority not null default 'normal',
  due_at timestamptz not null default now(),
  status task_status not null default 'open',
  source_finding_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table agents (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  key agent_key not null,
  name text not null,
  enabled boolean not null default true,
  schedule_cron text not null,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, key)
);

create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  agent_key agent_key not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status run_status not null default 'running',
  stats jsonb not null default '{}'::jsonb,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table agent_findings (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  agent_key agent_key not null,
  run_id uuid not null references agent_runs (id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  patient_id uuid references patients (id) on delete cascade,
  kind text not null,
  severity finding_severity not null default 'info',
  summary text not null,
  details jsonb not null default '{}'::jsonb,
  status finding_status not null default 'open',
  dedupe_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, dedupe_key)
);

create table approvals (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  finding_id uuid references agent_findings (id) on delete set null,
  agent_key agent_key not null,
  action_type approval_action not null,
  payload jsonb not null default '{}'::jsonb,
  preview text not null,
  status approval_status not null default 'pending',
  decided_by uuid references profiles (id) on delete set null,
  decided_at timestamptz,
  decision_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table daily_summaries (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  for_date date not null,
  metrics jsonb not null default '{}'::jsonb,
  narrative text not null default '',
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clinic_id, for_date)
);

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references clinics (id) on delete cascade,
  actor_type actor_type not null,
  actor_id text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  before jsonb,
  after jsonb,
  at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table messages
  add constraint messages_agent_run_fk foreign key (agent_run_id) references agent_runs (id) on delete set null,
  add constraint messages_approval_fk foreign key (approval_id) references approvals (id) on delete set null;

alter table tasks
  add constraint tasks_finding_fk foreign key (source_finding_id) references agent_findings (id) on delete set null;

-- Foreign keys are indexed so agent scans stay fast as a clinic grows.
create index on profiles (clinic_id);
create index on clinicians (clinic_id);
create index on clinicians (profile_id);
create index on schedules (clinic_id, clinician_id, weekday);
create index on patients (clinic_id, last_name);
create index on patients (clinic_id, phone);
create index on appointments (clinic_id, starts_at);
create index on appointments (clinic_id, status);
create index on appointments (patient_id);
create index on appointments (clinician_id);
create index on waitlist_entries (clinic_id, status);
create index on waitlist_entries (patient_id);
create index on visits (clinic_id, completed_at);
create index on visits (appointment_id);
create index on orders (clinic_id, status);
create index on orders (clinic_id, expected_by);
create index on orders (patient_id);
create index on orders (ordering_clinician_id);
create index on follow_ups (clinic_id, status, due_on);
create index on follow_ups (patient_id);
create index on invoices (clinic_id, status);
create index on invoices (visit_id);
create index on invoices (patient_id);
create index on invoice_lines (invoice_id);
create index on payments (invoice_id);
create index on consents (clinic_id, patient_id, type);
create index on message_templates (clinic_id, key);
create index on messages (clinic_id, patient_id);
create index on messages (clinic_id, status);
create index on messages (approval_id);
create index on routing_rules (clinic_id, active);
create index on tasks (clinic_id, status, priority);
create index on tasks (assigned_profile_id);
create index on agent_runs (clinic_id, agent_key, started_at desc);
create index on agent_findings (clinic_id, status, severity);
create index on agent_findings (clinic_id, agent_key);
create index on agent_findings (patient_id);
create index on approvals (clinic_id, status);
create index on approvals (finding_id);
create index on daily_summaries (clinic_id, for_date desc);
create index on audit_log (clinic_id, at desc);
