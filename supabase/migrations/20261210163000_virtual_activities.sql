alter table public.campus_activities
  add column modality text not null default 'Presencial'
  check (modality in ('Presencial', 'Virtual'));
update public.campus_activities
  set modality = 'Virtual',
      place = 'Videollamada del club',
      description = 'Aprende composición con tu celular en un taller por videollamada organizado por el club.'
  where id = 'foto';
