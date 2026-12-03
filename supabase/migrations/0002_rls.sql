-- Row level security. Staff can only touch rows in their own clinic.
-- Role checks mirror the UI: owners administer, clinicians own routing rules,
-- billing cannot see clinical detail, front desk cannot see revenue.

create or replace function public.current_clinic_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select clinic_id from public.profiles where user_id = auth.uid() limit 1;
$$;

create or replace function public.current_staff_role()
returns staff_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where user_id = auth.uid() limit 1;
$$;

alter table clinics enable row level security;
alter table profiles enable row level security;
alter table clinicians enable row level security;
alter table schedules enable row level security;
alter table patients enable row level security;
alter table appointments enable row level security;
alter table waitlist_entries enable row level security;
alter table visits enable row level security;
alter table orders enable row level security;
alter table follow_ups enable row level security;
alter table invoices enable row level security;
alter table invoice_lines enable row level security;
alter table payments enable row level security;
alter table consents enable row level security;
alter table message_templates enable row level security;
alter table messages enable row level security;
alter table routing_rules enable row level security;
alter table tasks enable row level security;
alter table agents enable row level security;
alter table agent_runs enable row level security;
alter table agent_findings enable row level security;
alter table approvals enable row level security;
alter table daily_summaries enable row level security;
alter table audit_log enable row level security;

-- Clinic and own profile
create policy clinic_read on clinics for select
  using (id = public.current_clinic_id());
create policy clinic_admin_write on clinics for update
  using (id = public.current_clinic_id() and public.current_staff_role() = 'owner')
  with check (id = public.current_clinic_id());

create policy profiles_read on profiles for select
  using (clinic_id = public.current_clinic_id());
create policy profiles_owner_write on profiles for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() = 'owner')
  with check (clinic_id = public.current_clinic_id());

-- Shared clinical tables: all staff in the clinic may read.
create policy clinicians_read on clinicians for select using (clinic_id = public.current_clinic_id());
create policy clinicians_admin on clinicians for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() = 'owner')
  with check (clinic_id = public.current_clinic_id());

create policy schedules_read on schedules for select using (clinic_id = public.current_clinic_id());
create policy schedules_write on schedules for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician'))
  with check (clinic_id = public.current_clinic_id());

create policy patients_read on patients for select using (clinic_id = public.current_clinic_id());
create policy patients_write on patients for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

create policy appointments_read on appointments for select using (clinic_id = public.current_clinic_id());
create policy appointments_write on appointments for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

create policy waitlist_read on waitlist_entries for select using (clinic_id = public.current_clinic_id());
create policy waitlist_write on waitlist_entries for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

-- Clinical detail is hidden from billing.
create policy visits_read on visits for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() <> 'billing');
create policy visits_write on visits for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician'))
  with check (clinic_id = public.current_clinic_id());

create policy orders_read on orders for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() <> 'billing');
create policy orders_write on orders for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

create policy followups_read on follow_ups for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() <> 'billing');
create policy followups_write on follow_ups for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

-- Revenue is hidden from front desk.
create policy invoices_read on invoices for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'billing'));
create policy invoices_write on invoices for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'billing'))
  with check (clinic_id = public.current_clinic_id());

create policy invoice_lines_read on invoice_lines for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'billing'));
create policy invoice_lines_write on invoice_lines for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'billing'))
  with check (clinic_id = public.current_clinic_id());

create policy payments_read on payments for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'billing'));
create policy payments_write on payments for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'billing'))
  with check (clinic_id = public.current_clinic_id());

create policy consents_read on consents for select using (clinic_id = public.current_clinic_id());
create policy consents_write on consents for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

create policy templates_read on message_templates for select using (clinic_id = public.current_clinic_id());
create policy templates_write on message_templates for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician'))
  with check (clinic_id = public.current_clinic_id());

create policy messages_read on messages for select using (clinic_id = public.current_clinic_id());
create policy messages_write on messages for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

-- Only clinicians and owners define clinical routing.
create policy rules_read on routing_rules for select using (clinic_id = public.current_clinic_id());
create policy rules_write on routing_rules for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician'))
  with check (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician'));

create policy tasks_read on tasks for select using (clinic_id = public.current_clinic_id());
create policy tasks_write on tasks for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

create policy agents_read on agents for select using (clinic_id = public.current_clinic_id());
create policy agents_owner_write on agents for all
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() = 'owner')
  with check (clinic_id = public.current_clinic_id() and public.current_staff_role() = 'owner');

create policy runs_read on agent_runs for select using (clinic_id = public.current_clinic_id());
create policy findings_read on agent_findings for select using (clinic_id = public.current_clinic_id());
create policy approvals_read on approvals for select using (clinic_id = public.current_clinic_id());
create policy approvals_decide on approvals for update
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician', 'front_desk'))
  with check (clinic_id = public.current_clinic_id());

create policy summaries_read on daily_summaries for select using (clinic_id = public.current_clinic_id());
create policy audit_read on audit_log for select
  using (clinic_id = public.current_clinic_id() and public.current_staff_role() in ('owner', 'clinician'));

-- Service role bypasses RLS for the seed script and scheduled agents.
-- Never expose the service role key to the browser.
