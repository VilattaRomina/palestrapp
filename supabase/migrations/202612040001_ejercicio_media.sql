-- Bucket público para la media de los ejercicios (imagen estática, GIF o video corto en loop).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ejercicios',
  'ejercicios',
  true,
  15728640,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists ejercicios_objetos_select on storage.objects;
create policy ejercicios_objetos_select on storage.objects
for select to anon, authenticated
using (bucket_id = 'ejercicios');

drop policy if exists ejercicios_objetos_insert on storage.objects;
create policy ejercicios_objetos_insert on storage.objects
for insert to authenticated
with check (bucket_id = 'ejercicios' and public.current_rol() = 'profe');

drop policy if exists ejercicios_objetos_update on storage.objects;
create policy ejercicios_objetos_update on storage.objects
for update to authenticated
using (bucket_id = 'ejercicios' and public.current_rol() = 'profe')
with check (bucket_id = 'ejercicios' and public.current_rol() = 'profe');

drop policy if exists ejercicios_objetos_delete on storage.objects;
create policy ejercicios_objetos_delete on storage.objects
for delete to authenticated
using (bucket_id = 'ejercicios' and public.current_rol() = 'profe');
