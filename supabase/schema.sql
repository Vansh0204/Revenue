-- Revive — AI Revenue Recovery Agent
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =====================
-- CUSTOMERS
-- =====================
create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null,
  payment_history_score int not null default 50 check (payment_history_score between 0 and 100),
  created_at timestamptz not null default now()
);

-- =====================
-- PAYMENTS
-- =====================
create type payment_status as enum ('failed', 'success', 'pending');
create type payment_type as enum ('one_time', 'recurring');
create type failure_reason as enum (
  'bank_failure', 'insufficient_funds', 'repeated_failure',
  'checkout_abandonment', 'recurring_failure', 'expired_card',
  'network_error', 'unknown'
);

create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references customers(id) on delete cascade,
  amount numeric not null,
  status payment_status not null default 'pending',
  failure_reason failure_reason,
  payment_type payment_type not null default 'one_time',
  retry_count int not null default 0,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =====================
-- RECOVERY CASES
-- =====================
create type recovery_case_status as enum (
  'pending', 'analyzing', 'in_progress',
  'recovered', 'failed', 'human_review', 'written_off'
);

create type recommended_action as enum (
  'retry_payment', 'send_notification',
  'escalate_human', 'write_off', 'send_reminder'
);

create table if not exists recovery_cases (
  id uuid primary key default uuid_generate_v4(),
  payment_id uuid not null references payments(id) on delete cascade,
  risk_score int check (risk_score between 0 and 100),
  recovery_probability numeric check (recovery_probability between 0 and 1),
  diagnosis text,
  recommended_action recommended_action,
  confidence numeric check (confidence between 0 and 1),
  ai_reason text,
  status recovery_case_status not null default 'pending',
  amount_at_risk numeric not null default 0,
  amount_recovered numeric not null default 0,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =====================
-- RECOVERY ACTIONS
-- =====================
create type action_status as enum ('pending', 'success', 'failed', 'blocked_by_guardrail');

create table if not exists recovery_actions (
  id uuid primary key default uuid_generate_v4(),
  recovery_case_id uuid not null references recovery_cases(id) on delete cascade,
  action_type text not null,
  status action_status not null default 'pending',
  guardrail_result jsonb,
  executed_at timestamptz,
  result jsonb
);

-- =====================
-- AUDIT EVENTS
-- =====================
create table if not exists audit_events (
  id uuid primary key default uuid_generate_v4(),
  recovery_case_id uuid not null references recovery_cases(id) on delete cascade,
  event_type text not null,
  description text not null,
  metadata jsonb not null default '{}',
  timestamp timestamptz not null default now()
);

-- =====================
-- INDEXES
-- =====================
create index if not exists idx_payments_customer_id on payments(customer_id);
create index if not exists idx_payments_status on payments(status);
create index if not exists idx_recovery_cases_payment_id on recovery_cases(payment_id);
create index if not exists idx_recovery_cases_status on recovery_cases(status);
create index if not exists idx_audit_events_recovery_case_id on audit_events(recovery_case_id);
