-- 008: esquema de la guía de seguimiento de adaptación en Colombia (ya aplicado en Supabase, proyecto «adaptacion colombia gfp»).
-- Aplicar DESPUÉS de 001-007. Un seguimiento (one to one) por colaborador y número: 1, 2, 3…

create table public.empresas (id smallint generated always as identity primary key, nombre text not null unique);
create table public.proyectos (id smallint generated always as identity primary key, nombre text not null unique);
create table public.entrevistadores (id smallint generated always as identity primary key, nombre text not null unique, activo boolean not null default true);
create table public.temas (id smallint generated always as identity primary key, nombre text not null unique);

create table public.preguntas (
  id         smallint generated always as identity primary key,
  tipo       text not null check (tipo in ('escala', 'abierta')),
  orden      smallint not null check (orden between 1 and 5),
  indicador  text not null,
  texto      text not null,
  mide       text,
  unique (tipo, orden)
);

create table public.colaboradores (
  id             bigint generated always as identity primary key,
  nombre         text not null unique,
  empresa_id     smallint references public.empresas (id),
  proyecto_id    smallint references public.proyectos (id),
  cargo          text,
  fecha_llegada  date,
  creado_en      timestamptz not null default now()
);

create table public.encuestas (
  id                         bigint generated always as identity primary key,
  codigo                     text not null unique,
  colaborador_id             bigint not null references public.colaboradores (id) on delete cascade,
  seguimiento                smallint not null check (seguimiento >= 1),
  fecha                      date,
  tiempo_colombia            text,
  entrevistador_id           smallint references public.entrevistadores (id),
  comentarios_ch             text,
  acciones_acordadas         text,
  alertas                    text,
  responsable_seguimiento    text,
  fecha_proximo_seguimiento  date,
  creado_en                  timestamptz not null default now(),
  actualizado_en             timestamptz not null default now(),
  unique (colaborador_id, seguimiento)
);
comment on table public.encuestas is 'Un one to one de adaptación por colaborador y número de seguimiento (1, 2, 3…).';

create table public.respuestas_escala (
  encuesta_id  bigint   not null references public.encuestas (id) on delete cascade,
  pregunta_id  smallint not null references public.preguntas (id),
  puntaje      smallint not null check (puntaje between 1 and 5),
  primary key (encuesta_id, pregunta_id)
);
create table public.respuestas_abiertas (
  encuesta_id  bigint   not null references public.encuestas (id) on delete cascade,
  pregunta_id  smallint not null references public.preguntas (id),
  texto        text not null,
  primary key (encuesta_id, pregunta_id)
);
create table public.verbatims (
  id           bigint generated always as identity primary key,
  encuesta_id  bigint   not null references public.encuestas (id) on delete cascade,
  pregunta_id  smallint not null references public.preguntas (id),
  orden        smallint not null default 0,
  texto        text not null,
  tema_id      smallint references public.temas (id),
  tono         text not null check (tono in ('pos', 'neu', 'neg', 'info'))
);
comment on table public.verbatims is 'Frases de las respuestas abiertas, sin nombres y con contexto.';

create index on public.colaboradores (empresa_id);
create index on public.colaboradores (proyecto_id);
create index on public.encuestas (colaborador_id);
create index on public.encuestas (seguimiento);
create index on public.encuestas (entrevistador_id);
create index on public.respuestas_escala (pregunta_id);
create index on public.respuestas_abiertas (pregunta_id);
create index on public.verbatims (encuesta_id);
create index on public.verbatims (pregunta_id);
create index on public.verbatims (tema_id);

create or replace function public.tocar_actualizado_en() returns trigger
language plpgsql set search_path = '' as $$
begin new.actualizado_en := now(); return new; end $$;
create trigger encuestas_actualizado_en before update on public.encuestas
for each row execute function public.tocar_actualizado_en();

create view public.resumen_encuestas with (security_invoker = on) as
select e.id, e.codigo, c.nombre, emp.nombre as empresa, p.nombre as proyecto, c.cargo, c.fecha_llegada,
       e.seguimiento, e.fecha, e.tiempo_colombia, ent.nombre as realizado_por,
       round(avg(r.puntaje), 1) as promedio,
       case when avg(r.puntaje) >= 4.5 then 'Muy buena adaptación'
            when avg(r.puntaje) >= 4.0 then 'Buena adaptación'
            when avg(r.puntaje) >= 3.0 then 'Adaptación en proceso'
            when avg(r.puntaje) >= 2.0 then 'Riesgo medio'
            else 'Riesgo alto' end as nivel
from public.encuestas e
join public.colaboradores c on c.id = e.colaborador_id
left join public.empresas emp on emp.id = c.empresa_id
left join public.proyectos p on p.id = c.proyecto_id
left join public.entrevistadores ent on ent.id = e.entrevistador_id
left join public.respuestas_escala r on r.encuesta_id = e.id
group by e.id, c.id, emp.nombre, p.nombre, ent.nombre;

-- Seguridad: leer = todos los roles activos, crear y editar = Admin y Editor, borrar = Admin.
do $$
declare t text;
begin
  foreach t in array array['empresas','proyectos','entrevistadores','preguntas','temas','colaboradores','encuestas','respuestas_escala','respuestas_abiertas','verbatims']
  loop perform public.apply_crud_policies(('public.' || t)::regclass); end loop;
end $$;

-- Guía de seguimiento: 5 preguntas con puntaje 1-5 y 4 abiertas.
insert into public.preguntas (tipo, orden, indicador, texto, mide) values
 ('escala', 1, 'Bienestar general', '¿Cómo te has sentido desde que llegaste a Colombia?', 'Cómo se siente con la experiencia en conjunto desde su llegada.'),
 ('escala', 2, 'Adaptación al trabajo', '¿Cómo te has sentido al adaptarte a la forma de trabajar en el proyecto?', 'Cómo se siente con el ritmo, las tareas y la dinámica del proyecto.'),
 ('escala', 3, 'Integración con el equipo', '¿Cómo te has sentido con el equipo con el que trabajas allá?', 'Cómo percibe el trato y la colaboración con sus compañeros.'),
 ('escala', 4, 'Apoyo de la jefatura', '¿Cómo te has sentido con el acompañamiento de tu jefatura?', 'Cómo percibe la orientación y el respaldo que recibe.'),
 ('escala', 5, 'Adaptación personal', '¿Cómo te has sentido viviendo en Colombia durante este tiempo?', 'Cómo lleva su rutina fuera del trabajo, como el alojamiento, los traslados o estar lejos de su familia.'),
 ('abierta', 1, 'Aspectos positivos', '¿Qué es lo que más te ha gustado de tu experiencia en Colombia?', 'Qué valora de su experiencia.'),
 ('abierta', 2, 'Principal dificultad', '¿Qué ha sido lo más difícil para ti desde que llegaste, dentro o fuera del trabajo?', 'Qué situación le ha costado más.'),
 ('abierta', 3, 'Intención de continuar', 'Si se diera la posibilidad de quedarte más tiempo en Colombia, ¿te gustaría continuar? ¿Qué influiría en tu decisión?', 'Si quiere extender su asignación y qué motivos o condiciones influyen en su decisión.'),
 ('abierta', 4, 'Necesidades de apoyo', '¿Qué apoyo te gustaría recibir de Capital Humano o de tu jefatura durante tu estancia?', 'Qué ayuda concreta le facilitaría su estancia.');

insert into public.empresas (nombre) values ('Friopacking'), ('Frioteam'), ('Coldtainer'), ('Friopacking Colombia');

create or replace function public.guardar_colaborador(p jsonb) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare v_emp smallint; v_proy smallint; v_id bigint;
begin
  if not public.can_write() then raise exception 'Tu rol no permite editar' using errcode = '42501'; end if;
  insert into public.empresas (nombre) values (trim(p ->> 'empresa')) on conflict (nombre) do nothing;
  insert into public.proyectos (nombre) values (trim(p ->> 'proyecto')) on conflict (nombre) do nothing;
  select id into v_emp from public.empresas where nombre = trim(p ->> 'empresa');
  select id into v_proy from public.proyectos where nombre = trim(p ->> 'proyecto');
  if nullif(p ->> 'id', '') is not null then
    update public.colaboradores set nombre = trim(p ->> 'nombre'), empresa_id = v_emp, proyecto_id = v_proy,
      cargo = nullif(trim(p ->> 'cargo'), ''), fecha_llegada = nullif(p ->> 'fecha_llegada', '')::date
    where id = (p ->> 'id')::bigint returning id into v_id;
  else
    insert into public.colaboradores (nombre, empresa_id, proyecto_id, cargo, fecha_llegada)
    values (trim(p ->> 'nombre'), v_emp, v_proy, nullif(trim(p ->> 'cargo'), ''), nullif(p ->> 'fecha_llegada', '')::date)
    returning id into v_id;
  end if;
  return v_id;
end $$;

-- SECURITY DEFINER: al editar un seguimiento se reemplazan sus puntajes, respuestas y verbatims (borrar e insertar) y un
-- Editor no puede borrar. La función comprueba can_write() antes de tocar nada.
create or replace function public.guardar_encuesta(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_col bigint := (p ->> 'colaborador_id')::bigint;
  v_seg smallint := (p ->> 'seguimiento')::smallint;
  v_cod text := nullif(p ->> 'codigo', '');
  v_ent smallint; v_id bigint; v_base text; v_n int := 1; i int; it jsonb;
begin
  if not public.can_write() then raise exception 'Tu rol no permite editar' using errcode = '42501'; end if;
  if nullif(trim(p ->> 'realizado_por'), '') is not null then
    insert into public.entrevistadores (nombre) values (trim(p ->> 'realizado_por')) on conflict (nombre) do nothing;
    select id into v_ent from public.entrevistadores where nombre = trim(p ->> 'realizado_por');
  end if;
  if v_cod is null then select codigo into v_cod from public.encuestas where colaborador_id = v_col and seguimiento = v_seg; end if;
  if v_cod is null then
    select upper(string_agg(left(t.w, 1), '' order by t.o)) into v_base
      from public.colaboradores c, unnest(regexp_split_to_array(trim(c.nombre), '\s+')) with ordinality as t(w, o)
     where c.id = v_col and t.o <= 3;
    v_base := coalesce(v_base, 'COL');
    v_cod := v_base || '-S' || v_seg;
    while exists (select 1 from public.encuestas where codigo = v_cod) loop
      v_n := v_n + 1; v_cod := v_base || v_n || '-S' || v_seg;
    end loop;
  end if;
  insert into public.encuestas (codigo, colaborador_id, seguimiento, fecha, tiempo_colombia, entrevistador_id, comentarios_ch, acciones_acordadas, alertas, responsable_seguimiento, fecha_proximo_seguimiento)
  values (v_cod, v_col, v_seg, nullif(p ->> 'fecha', '')::date, nullif(trim(p ->> 'tiempo_colombia'), ''), v_ent, nullif(p ->> 'comentarios', ''), nullif(p ->> 'acciones', ''),
          nullif(p ->> 'alertas', ''), nullif(p ->> 'responsable', ''), nullif(p ->> 'fecha_prox', '')::date)
  on conflict (codigo) do update set fecha = excluded.fecha, tiempo_colombia = excluded.tiempo_colombia, entrevistador_id = excluded.entrevistador_id,
    comentarios_ch = excluded.comentarios_ch, acciones_acordadas = excluded.acciones_acordadas, alertas = excluded.alertas,
    responsable_seguimiento = excluded.responsable_seguimiento, fecha_proximo_seguimiento = excluded.fecha_proximo_seguimiento
  returning id into v_id;

  delete from public.respuestas_escala where encuesta_id = v_id;
  for i in 0..4 loop
    insert into public.respuestas_escala (encuesta_id, pregunta_id, puntaje)
    select v_id, q.id, (p -> 'r' ->> i)::smallint from public.preguntas q where q.tipo = 'escala' and q.orden = i + 1;
  end loop;

  delete from public.respuestas_abiertas where encuesta_id = v_id;
  for i in 0..3 loop
    if nullif(trim(p -> 'a' ->> i), '') is not null then
      insert into public.respuestas_abiertas (encuesta_id, pregunta_id, texto)
      select v_id, q.id, trim(p -> 'a' ->> i) from public.preguntas q where q.tipo = 'abierta' and q.orden = i + 1;
    end if;
  end loop;

  delete from public.verbatims where encuesta_id = v_id;
  i := 0;
  for it in select value from jsonb_array_elements(coalesce(p -> 'v', '[]'::jsonb)) loop
    if nullif(it ->> 'tema', '') is not null then
      insert into public.temas (nombre) values (it ->> 'tema') on conflict (nombre) do nothing;
    end if;
    insert into public.verbatims (encuesta_id, pregunta_id, orden, texto, tema_id, tono)
    select v_id, q.id, i, it ->> 'texto', (select t.id from public.temas t where t.nombre = it ->> 'tema'),
           case when it ->> 'tono' in ('pos', 'neu', 'neg', 'info') then it ->> 'tono' else 'info' end
    from public.preguntas q where q.tipo = 'abierta' and q.orden = (it ->> 'p')::int + 1;
    i := i + 1;
  end loop;
  return v_cod;
end $$;

revoke all on function public.guardar_colaborador(jsonb), public.guardar_encuesta(jsonb) from public, anon;
grant execute on function public.guardar_colaborador(jsonb), public.guardar_encuesta(jsonb) to authenticated;
revoke execute on function public.guard_last_admin() from public, anon, authenticated;
