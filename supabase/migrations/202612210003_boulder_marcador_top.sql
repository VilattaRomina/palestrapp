alter table public.boulder_marcador
  drop constraint if exists boulder_marcador_tipo_check;

update public.boulder_marcador
set tipo = 'top'
where tipo = 'final';

alter table public.boulder_marcador
  add constraint boulder_marcador_tipo_check
  check (tipo in ('salida', 'mano', 'pie', 'top'));
