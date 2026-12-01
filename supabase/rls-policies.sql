-- =====================================================================
-- PGOS Row Level Security — Phase F (NEW FILE, never run by the app)
-- =====================================================================
-- Run this by hand in the Supabase SQL Editor (Dashboard -> SQL Editor).
-- It only affects database access. It does NOT change the demo: the app
-- today reads through the anon key and a localStorage seed, so DO NOT
-- enforce this until the app reads through authenticated Supabase
-- queries (supabase.auth user + owner_id on every row). Enforcing early
-- would lock the demo out of its own data.
--
-- What already exists: supabase/schema.sql already enables RLS and adds
-- owner policies for properties, tenants, payments, complaints (and
-- others). This file restates those six tables idempotently (DROP IF
-- EXISTS + CREATE, so it is safe to run twice) and FILLS THE GAPS:
-- schema.sql enables RLS on tasks and staff but defines NO policy for
-- them, which means deny-all for every role. The task/staff/audit_log
-- policies below fix that.
--
-- Rule shape everywhere: an owner only sees rows for properties they own
-- (properties.owner_id = auth.uid()), and child rows only when their
-- property_id belongs to one of those properties.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Enable RLS (idempotent — no-op where already enabled)
-- ---------------------------------------------------------------------
alter table properties enable row level security;
alter table tenants enable row level security;
alter table payments enable row level security;
alter table complaints enable row level security;
alter table tasks enable row level security;
alter table staff enable row level security;
alter table audit_log enable row level security;

-- ---------------------------------------------------------------------
-- properties: owner sees and manages only their own properties
-- ---------------------------------------------------------------------
drop policy if exists "Owners manage own properties" on properties;
create policy "Owners manage own properties" on properties
  for all using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------
-- tenants: owners manage tenants of their properties; a tenant sees
-- only their own row (tenants.user_id links the row to auth.users)
-- ---------------------------------------------------------------------
drop policy if exists "Owners manage tenants" on tenants;
create policy "Owners manage tenants" on tenants
  for all using (
    exists (select 1 from properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid())
  );

drop policy if exists "Tenants can view own profile" on tenants;
create policy "Tenants can view own profile" on tenants
  for select using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- payments: owners manage payments of their properties; a tenant sees
-- only payments linked to their own tenant row
-- ---------------------------------------------------------------------
drop policy if exists "Owners manage payments" on payments;
create policy "Owners manage payments" on payments
  for all using (
    exists (select 1 from properties
      where properties.id = payments.property_id
      and properties.owner_id = auth.uid())
  );

drop policy if exists "Tenants can view own payments" on payments;
create policy "Tenants can view own payments" on payments
  for select using (
    exists (select 1 from tenants
      where tenants.id = payments.tenant_id
      and tenants.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------
-- complaints: owners manage complaints of their properties; a tenant
-- manages only their own complaints
-- ---------------------------------------------------------------------
drop policy if exists "Owners manage complaints" on complaints;
create policy "Owners manage complaints" on complaints
  for all using (
    exists (select 1 from properties
      where properties.id = complaints.property_id
      and properties.owner_id = auth.uid())
  );

drop policy if exists "Tenants manage own complaints" on complaints;
create policy "Tenants manage own complaints" on complaints
  for all using (
    exists (select 1 from tenants
      where tenants.id = complaints.tenant_id
      and tenants.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------
-- tasks: NEW — owners manage tasks of their properties; assigned staff
-- can view (not edit) the tasks assigned to them
-- ---------------------------------------------------------------------
drop policy if exists "Owners manage tasks" on tasks;
create policy "Owners manage tasks" on tasks
  for all using (
    exists (select 1 from properties
      where properties.id = tasks.property_id
      and properties.owner_id = auth.uid())
  );

drop policy if exists "Staff can view assigned tasks" on tasks;
create policy "Staff can view assigned tasks" on tasks
  for select using (
    exists (select 1 from staff
      where staff.id = tasks.assigned_to
      and staff.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------
-- staff: NEW — owners manage staff of their properties; a staff member
-- can view (not edit) their own row. Salary is in this table: keep it
-- out of staff-visible UI as well (see components/MoneyGuard.tsx).
-- ---------------------------------------------------------------------
drop policy if exists "Owners manage staff" on staff;
create policy "Owners manage staff" on staff
  for all using (
    exists (select 1 from properties
      where properties.id = staff.property_id
      and properties.owner_id = auth.uid())
  );

drop policy if exists "Staff can view own profile" on staff;
create policy "Staff can view own profile" on staff
  for select using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- audit_log: NEW — owners can read/write audit rows only for their own
-- properties. Rows without a property_id (e.g. a plain login event)
-- are app-side only and never written to this table.
-- ---------------------------------------------------------------------
drop policy if exists "Owners view own audit log" on audit_log;
create policy "Owners view own audit log" on audit_log
  for select using (
    exists (select 1 from properties
      where properties.id = audit_log.property_id
      and properties.owner_id = auth.uid())
  );

drop policy if exists "Owners write own audit log" on audit_log;
create policy "Owners write own audit log" on audit_log
  for insert with check (
    exists (select 1 from properties
      where properties.id = audit_log.property_id
      and properties.owner_id = auth.uid())
  );
