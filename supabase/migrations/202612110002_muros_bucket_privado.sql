-- El bucket `muros` pasa a privado: las fotos se muestran con URLs firmadas
-- de corta duración. Un alumno activo solo puede firmar objetos de muros
-- activos; el profe puede firmar todos para gestionarlos. `current_rol()`
-- devuelve NULL para alumnos inactivos (ver migración anterior).
update storage.buckets
set public = false
where id = 'muros';

drop policy if exists muros_objetos_select on storage.objects;
create policy muros_objetos_select on storage.objects
for select to authenticated
using (
  bucket_id = 'muros'
  and (
    public.current_rol() = 'profe'
    or (
      public.current_rol() = 'alumno'
      and exists (
        select 1
        from public.muro_foto mf
        where (mf.path = storage.objects.name or mf.thumb_path = storage.objects.name)
          and exists (
            select 1
            from public.muro m
            where m.id = mf.muro_id
              and m.activo
          )
      )
    )
  )
);
