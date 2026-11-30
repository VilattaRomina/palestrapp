create unique index if not exists usuario_un_solo_profe
  on public.usuario ((rol))
  where rol = 'profe';
