-- Supabase otorga EXECUTE a anon/authenticated por privilegios por defecto.
-- Las funciones de negocio no deben quedar expuestas a anon; registrar_asistencia
-- queda exclusiva de la API con service_role.

revoke execute on function public.current_rol() from anon;
revoke execute on function public.clases_restantes(uuid) from anon;
revoke execute on function public.registrar_asistencia(uuid, date) from anon, authenticated;
revoke execute on function public.guardar_rutina(uuid, uuid, text, jsonb) from anon;
revoke execute on function public.duplicar_rutina(uuid) from anon;
revoke execute on function public.asignar_rutina(uuid, uuid) from anon;
revoke execute on function public.guardar_boulder(uuid, uuid, text, text, text, jsonb) from anon;
