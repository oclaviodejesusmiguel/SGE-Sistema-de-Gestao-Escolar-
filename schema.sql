-- SGE multi-escolas: esquema inicial PostgreSQL para Supabase.
-- Rever e aplicar apenas depois de confirmar o projecto Supabase correcto.
-- As políticas isolam os dados por escola; não substituem testes de segurança.

create extension if not exists pgcrypto;

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  academic_year text,
  phone text,
  email text,
  address text,
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete restrict,
  full_name text not null,
  role text not null check (role in ('school_admin','secretary','teacher','student','finance')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  grade text,
  shift text,
  room text,
  academic_year text,
  created_at timestamptz not null default now()
);

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  specialty text,
  phone text,
  email text,
  address text,
  qr_token text not null default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  name text not null,
  birth date,
  gender text,
  guardian text,
  phone text,
  address text,
  enrollment_number text,
  qr_token text not null default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now(),
  unique (school_id, enrollment_number),
  unique (school_id, qr_token)
);

create unique index if not exists idx_teachers_school_qr on public.teachers(school_id, qr_token);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  teacher_id uuid references public.teachers(id) on delete set null,
  name text not null,
  grade text,
  hours numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete restrict,
  enrollment_date date,
  academic_year text,
  status text,
  created_at timestamptz not null default now()
);

create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  term text,
  assessment text,
  score numeric(5,2) check (score between 0 and 20),
  assessment_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  attendance_date date not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete restrict,
  description text not null,
  amount numeric(14,2) not null check (amount >= 0),
  payment_date date,
  method text,
  status text,
  reference text,
  created_at timestamptz not null default now()
);

create or replace function public.current_school_id()
returns uuid language sql stable security definer
set search_path = public
as $$
  select school_id from public.profiles
  where id = auth.uid() and active = true
  limit 1
$$;

alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.teachers enable row level security;
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.enrollments enable row level security;
alter table public.grades enable row level security;
alter table public.attendance enable row level security;
alter table public.payments enable row level security;

-- Perfil: o utilizador só pode consultar o seu próprio perfil.
create policy "profiles_read_self" on public.profiles
for select to authenticated using (id = auth.uid());

-- Escola: utilizadores autenticados só podem consultar a sua escola.
create policy "schools_read_own" on public.schools
for select to authenticated using (id = public.current_school_id());

-- Dados escolares: isolamento por school_id.
do $$
declare t text;
begin
  foreach t in array array['classes','teachers','students','subjects','enrollments','grades','attendance','payments']
  loop
    execute format(
      'create policy %I on public.%I for all to authenticated using (school_id = public.current_school_id()) with check (school_id = public.current_school_id())',
      t || '_school_isolation', t
    );
  end loop;
end $$;

create index if not exists idx_students_school on public.students(school_id);
create index if not exists idx_teachers_school on public.teachers(school_id);
create index if not exists idx_classes_school on public.classes(school_id);
create index if not exists idx_grades_student on public.grades(student_id);
create index if not exists idx_attendance_student_date on public.attendance(student_id, attendance_date);
create index if not exists idx_payments_student on public.payments(student_id);

-- ATENÇÃO:
-- A criação de escolas e perfis deve ser feita por um fluxo administrativo
-- confiável. Não permita que utilizadores comuns escolham livremente school_id.
-- As políticas acima são uma base inicial; adicionar permissões por função
-- (role) e validar cada relação entre registos antes de usar com dados reais.
