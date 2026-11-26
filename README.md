# Clima · Confort predictivo

Frontend web para visualizar la climatización predictiva de varias habitaciones. La demo arranca en modo mock: simula sensores, rutina, predicciones, pre-enfriamiento, actividad y preferencias sin necesitar backend.

## Requisitos e instalación

- Node.js 20.19 o superior (o 22.12+) y npm.
- Un proyecto Supabase solo cuando quieras conectar datos reales.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Abre la dirección local que muestra Vite. La interfaz está en español y se adapta a móvil y escritorio.

## Modo demo y Supabase

En `.env.local`, conserva `VITE_USE_MOCK=true` para usar los datos simulados. La demo incluye Recámara principal, Sala y Oficina, siete días de actividad y precisión, y avanza un minuto simulado cada cinco segundos. Para acelerar una hora, usa `Alt+D`.

Para conectar Supabase:

1. Crea un proyecto y abre **SQL Editor**.
2. Ejecuta el SQL completo de la sección siguiente. El SQL crea las tablas, índices, políticas RLS, la vista de precisión, datos iniciales de habitaciones y la publicación Realtime.
3. En `.env.local`, asigna `VITE_USE_MOCK=false`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` desde la configuración **Project Settings → API** de Supabase.
4. Reinicia Vite. No hace falta cambiar código para seleccionar la implementación real.
5. Configura el ESP32 y el proceso de IA para escribir en el mismo proyecto, siguiendo el contrato al final de este documento.

La clave `anon` está diseñada para estar en el navegador; nunca pongas `service_role` en una variable `VITE_*`. Las políticas abiertas que aparecen abajo sirven para una demostración aislada. Los registros de presencia revelan hábitos personales: para producción, vincula cada política a usuarios/dispositivos y habitaciones concretos. Las políticas `authenticated` de este esquema también son amplias; no publiques datos reales sin restringirlas y proteger la ingestión del ESP32.

## SQL completo del esquema

```sql
create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sensor_readings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  temperature double precision not null,
  humidity double precision not null,
  motion_detected boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sensor_readings_room_created_idx on public.sensor_readings(room_id, created_at desc);

create table if not exists public.occupancy_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  entered_at timestamptz not null,
  left_at timestamptz
);
create index if not exists occupancy_sessions_room_entered_idx on public.occupancy_sessions(room_id, entered_at desc);

create table if not exists public.predictions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  predicted_arrival timestamptz not null,
  confidence double precision not null check (confidence between 0 and 1),
  precool_start_at timestamptz not null,
  estimated_cooling_minutes integer not null check (estimated_cooling_minutes >= 0),
  model_version text not null,
  created_at timestamptz not null default now()
);
create index if not exists predictions_room_created_idx on public.predictions(room_id, created_at desc);

create table if not exists public.ac_state (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  is_on boolean not null default false,
  target_temp double precision not null default 23,
  mode text not null default 'predictive' check (mode in ('predictive', 'manual')),
  reason text not null default 'idle' check (reason in ('precooling', 'occupied', 'idle', 'manual')),
  updated_at timestamptz not null default now()
);

create table if not exists public.room_settings (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  ideal_temp double precision not null default 23,
  off_after_minutes integer not null default 10 check (off_after_minutes > 0),
  predictive_enabled boolean not null default true,
  min_confidence double precision not null default 0.7 check (min_confidence between 0 and 1)
);

create table if not exists public.ac_commands (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  command text not null check (command in ('on', 'off', 'set_temp')),
  value double precision,
  source text not null check (source in ('ai', 'user')),
  status text not null default 'pending' check (status in ('pending', 'done')),
  created_at timestamptz not null default now()
);
create index if not exists ac_commands_pending_idx on public.ac_commands(room_id, status, created_at);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  event text not null check (event in ('person_entered', 'room_empty', 'precool_started', 'ac_on', 'ac_off', 'prediction_hit', 'prediction_miss')),
  description text not null,
  created_at timestamptz not null default now()
);
create index if not exists activity_log_room_created_idx on public.activity_log(room_id, created_at desc);

create or replace view public.prediction_accuracy
with (security_invoker = true) as
select
  p.room_id,
  p.predicted_arrival::date as date,
  p.predicted_arrival as predicted,
  nearest.entered_at as actual,
  round(extract(epoch from (nearest.entered_at - p.predicted_arrival)) / 60)::integer as error_minutes
from public.predictions p
left join lateral (
  select s.entered_at
  from public.occupancy_sessions s
  where s.room_id = p.room_id
    and s.entered_at::date = p.predicted_arrival::date
  order by abs(extract(epoch from (s.entered_at - p.predicted_arrival)))
  limit 1
) nearest on true;

alter table public.rooms enable row level security;
alter table public.sensor_readings enable row level security;
alter table public.occupancy_sessions enable row level security;
alter table public.predictions enable row level security;
alter table public.ac_state enable row level security;
alter table public.room_settings enable row level security;
alter table public.ac_commands enable row level security;
alter table public.activity_log enable row level security;

drop policy if exists "demo rooms read" on public.rooms;
create policy "demo rooms read" on public.rooms for select to anon, authenticated using (true);
drop policy if exists "demo readings read" on public.sensor_readings;
create policy "demo readings read" on public.sensor_readings for select to anon, authenticated using (true);
drop policy if exists "demo sessions read" on public.occupancy_sessions;
create policy "demo sessions read" on public.occupancy_sessions for select to anon, authenticated using (true);
drop policy if exists "demo predictions read" on public.predictions;
create policy "demo predictions read" on public.predictions for select to anon, authenticated using (true);
drop policy if exists "demo state read" on public.ac_state;
create policy "demo state read" on public.ac_state for select to anon, authenticated using (true);
drop policy if exists "demo settings read" on public.room_settings;
create policy "demo settings read" on public.room_settings for select to anon, authenticated using (true);
drop policy if exists "demo settings insert" on public.room_settings;
create policy "demo settings insert" on public.room_settings for insert to anon, authenticated with check (true);
drop policy if exists "demo settings update" on public.room_settings;
create policy "demo settings update" on public.room_settings for update to anon, authenticated using (true) with check (true);
drop policy if exists "demo commands insert" on public.ac_commands;
create policy "demo commands insert" on public.ac_commands for insert to anon, authenticated with check (source = 'user');
drop policy if exists "demo activity read" on public.activity_log;
create policy "demo activity read" on public.activity_log for select to anon, authenticated using (true);
drop policy if exists "demo device readings insert" on public.sensor_readings;
create policy "demo device readings insert" on public.sensor_readings for insert to authenticated with check (true);
drop policy if exists "demo device sessions insert" on public.occupancy_sessions;
create policy "demo device sessions insert" on public.occupancy_sessions for insert to authenticated with check (true);
drop policy if exists "demo device sessions update" on public.occupancy_sessions;
create policy "demo device sessions update" on public.occupancy_sessions for update to authenticated using (true) with check (true);
drop policy if exists "demo device state update" on public.ac_state;
create policy "demo device state update" on public.ac_state for update to authenticated using (true) with check (true);
drop policy if exists "demo device commands read" on public.ac_commands;
create policy "demo device commands read" on public.ac_commands for select to authenticated using (status = 'pending');
drop policy if exists "demo device commands update" on public.ac_commands;
create policy "demo device commands update" on public.ac_commands for update to authenticated using (status = 'pending') with check (true);
drop policy if exists "demo activity insert" on public.activity_log;
create policy "demo activity insert" on public.activity_log for insert to authenticated with check (true);

grant select on public.rooms, public.sensor_readings, public.occupancy_sessions,
  public.predictions, public.ac_state, public.room_settings, public.ac_commands, public.activity_log,
  public.prediction_accuracy to anon, authenticated;
grant insert, update on public.room_settings to anon, authenticated;
grant insert on public.ac_commands to anon, authenticated;
grant insert on public.sensor_readings, public.occupancy_sessions, public.activity_log to authenticated;
grant update on public.occupancy_sessions, public.ac_state, public.ac_commands to authenticated;

insert into public.rooms (id, name) values
  ('00000000-0000-4000-8000-000000000001', 'Recámara principal'),
  ('00000000-0000-4000-8000-000000000002', 'Sala'),
  ('00000000-0000-4000-8000-000000000003', 'Oficina')
on conflict (id) do nothing;

insert into public.room_settings (room_id)
select id from public.rooms
on conflict (room_id) do nothing;

insert into public.ac_state (room_id, is_on, target_temp, mode, reason)
select id, false, 23, 'predictive', 'idle' from public.rooms
on conflict (room_id) do nothing;

do $$ begin alter publication supabase_realtime add table public.rooms; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.sensor_readings; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.occupancy_sessions; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.predictions; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.ac_state; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.room_settings; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.ac_commands; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.activity_log; exception when duplicate_object then null; end $$;
```

Las tablas de datos aparecen cuando el ESP32 y el proceso de IA comienzan a escribir. Hasta entonces, el servicio real muestra el estado vacío en vez de inventar lecturas.

## Contrato con el backend/IA

| Actor | Lee | Escribe |
| --- | --- | --- |
| ESP32 (HC-SR501 + DHT22) | `ac_commands` pendientes para ejecutar órdenes | `sensor_readings`; confirma `ac_commands.status` y publica `ac_state` después de ejecutar |
| Backend de IA | `sensor_readings`, `occupancy_sessions`, `room_settings` | Aprende/actualiza `occupancy_sessions`, crea `predictions`, genera órdenes predictivas en `ac_commands` y registra `activity_log` |
| Frontend | `rooms`, `sensor_readings`, `occupancy_sessions`, `predictions`, `ac_state`, `room_settings`, `activity_log`, `prediction_accuracy` | Cambia `room_settings` y añade órdenes manuales en `ac_commands` con `source='user'` |

El ESP32 puede derivar la entrada/salida de la persona al detectar cambios de presencia y guardar sesiones con `entered_at`/`left_at`; si esa lógica vive en el backend, ese proceso escribe `occupancy_sessions`. El modelo consulta esas sesiones para aprender horarios, luego escribe la hora prevista, confianza, inicio del pre-enfriamiento y versión del modelo. `prediction_accuracy` empareja cada predicción con la entrada real más cercana de ese día y calcula el error en minutos.

El cliente Supabase solo usa la clave pública `anon`. El backend de IA y cualquier ingestión privilegiada deben usar una Edge Function o un servicio protegido; `service_role` nunca debe llegar al navegador ni al firmware. Las políticas SQL abiertas están pensadas únicamente para presentar la demo y deben sustituirse por políticas con autenticación antes de manejar presencia real.

## Estructura

- `src/services/DataService.ts`: contrato independiente de la fuente.
- `src/services/mockService.ts`: simulación local con aceleración `Alt+D`.
- `src/services/supabaseService.ts`: consultas y suscripciones Realtime.
- `src/hooks/`: carga y actualización de habitaciones, lecturas, predicciones, rutina, preferencias y actividad.
- `src/types/database.ts`: tablas/vista del esquema Supabase.
- `src/components/` y `src/pages/`: elementos reutilizables y pantallas.

## Comandos

```bash
npm run dev
npm run lint
npm run build
npm run preview
```