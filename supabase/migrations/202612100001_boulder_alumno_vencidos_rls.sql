-- El alumno no puede leer boulders ocultos ni vencidos, ni siquiera con una
-- consulta directa usando su JWT. La precedencia del estado en el panel del
-- profe sigue siendo vencido > oculto > visible; acá solo se endurece la RLS.
drop policy if exists boulder_select on public.boulder;
create policy boulder_select on public.boulder
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and activo
    and visible
    and (fecha_vencimiento is null or fecha_vencimiento >= current_date)
    and exists (
      select 1
      from public.muro_foto mf
      join public.muro m on m.id = mf.muro_id
      where mf.id = boulder.muro_foto_id
        and m.activo
    )
  )
);

drop policy if exists boulder_marcador_select on public.boulder_marcador;
create policy boulder_marcador_select on public.boulder_marcador
for select to authenticated
using (
  public.current_rol() = 'profe'
  or (
    public.current_rol() = 'alumno'
    and exists (
      select 1
      from public.boulder b
      join public.muro_foto mf on mf.id = b.muro_foto_id
      join public.muro m on m.id = mf.muro_id
      where b.id = boulder_marcador.boulder_id
        and b.activo
        and b.visible
        and (b.fecha_vencimiento is null or b.fecha_vencimiento >= current_date)
        and m.activo
    )
  )
);

-- El bucket `muros` sigue público con rutas UUID para poder mostrar las fotos
-- con getPublicUrl. La protección de boulders ocultos/vencidos vive en la RLS
-- de `boulder` y `boulder_marcador`, no en la URL del objeto. Para no exponer
-- el listado de archivos, se quita la lectura amplia de storage.objects para
-- anon y cualquier autenticado: solo el profe puede listar/leer por la Storage
-- API. La escritura y el borrado siguen restringidos al profe.
drop policy if exists muros_objetos_select on storage.objects;
create policy muros_objetos_select on storage.objects
for select to authenticated
using (bucket_id = 'muros' and public.current_rol() = 'profe');
