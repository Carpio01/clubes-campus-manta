create table public.campus_activities (
  id text primary key, name text not null, club text not null, category text not null,
  emoji text not null, description text not null, schedule text not null, place text not null,
  points integer not null check (points > 0), position integer not null
);
create table public.campus_rewards (
  id text primary key, name text not null, merchant text not null, emoji text not null,
  description text not null, cost integer not null check (cost > 0), position integer not null
);
alter table public.campus_activities enable row level security;
alter table public.campus_rewards enable row level security;
revoke all on public.campus_activities, public.campus_rewards from anon, authenticated;
grant select on public.campus_activities, public.campus_rewards to anon, authenticated;
create policy "Browse demo activities" on public.campus_activities for select to anon, authenticated using (true);
create policy "Browse demo rewards" on public.campus_rewards for select to anon, authenticated using (true);
insert into public.campus_activities (id,name,club,category,emoji,description,schedule,place,points,position) values
  ('robotica', 'Arma tu primer robot', 'Club de Robótica', 'Tecnología', '🤖', 'Construye un prototipo sencillo en equipo. No necesitas experiencia.', 'Mar · 15:00', 'Laboratorio 2', 40, 1),
  ('foto', 'Retrata tu campus', 'Club de Fotografía', 'Arte', '📷', 'Un recorrido para aprender composición y tomar mejores fotos con tu celular.', 'Mié · 16:00', 'Patio central', 30, 2),
  ('voley', 'Vóley para principiantes', 'Club Deportivo', 'Deportes', '🏐', 'Juega un partido amistoso y practica lo básico con otros estudiantes.', 'Jue · 17:00', 'Cancha techada', 30, 3),
  ('costa', 'Brigada por la costa', 'Club Ambiental', 'Voluntariado', '🌱', 'Únete a una jornada de limpieza y clasificación de residuos junto al mar.', 'Sáb · 09:00', 'Punto de encuentro del campus', 50, 4);
insert into public.campus_rewards (id,name,merchant,emoji,description,cost,position) values
  ('impresiones', '5 impresiones', 'Papelería del Campus', '🖨️', 'Cinco páginas en blanco y negro.', 30, 1),
  ('cafe', 'Café pequeño', 'Café La Esquina', '☕', 'Un americano caliente para tu próxima pausa.', 40, 2),
  ('cuaderno', 'Cuaderno de bolsillo', 'Papelería del Campus', '📒', 'Un cuaderno pequeño para llevar en la mochila.', 65, 3);
