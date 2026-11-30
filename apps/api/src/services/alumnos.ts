import { ApiError, apiErrorDeAuth } from '../lib/errors';
import { toAlumnoDto, toAlumnoEstadoDto } from '../lib/dto';
import type { AdminClient, UserClient } from '../lib/supabase';
import type { ActualizarAlumnoRequest, CrearAlumnoRequest } from '../schemas/alumnos';
import type { AlumnoDto, AlumnoEstadoDto } from '../types';

export async function crearAlumno(
  admin: AdminClient,
  input: CrearAlumnoRequest,
): Promise<AlumnoDto> {
  const { data: existente, error: busquedaError } = await admin
    .from('usuario')
    .select('id')
    .eq('email', input.email)
    .maybeSingle();

  if (busquedaError) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo verificar el email');
  }

  if (existente) {
    throw new ApiError(409, 'USUARIO_YA_EXISTE', 'Ya existe un usuario con ese email');
  }

  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
  });

  if (authError) {
    throw apiErrorDeAuth(authError);
  }

  if (!authUser.user) {
    throw new ApiError(500, 'AUTH_USER_ERROR', 'No se pudo crear el usuario en Auth');
  }

  const userId = authUser.user.id;

  try {
    const { error: usuarioError } = await admin.from('usuario').insert({
      id: userId,
      nombre: input.nombre,
      email: input.email,
      rol: 'alumno',
    });

    if (usuarioError) {
      throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo guardar el usuario');
    }

    const { data: alumno, error: alumnoError } = await admin
      .from('alumno')
      .insert({
        usuario_id: userId,
        plan: input.plan,
        clases_por_periodo: input.clasesPorPeriodo,
        fecha_alta: input.fechaAlta,
      })
      .select()
      .single();

    if (alumnoError || !alumno) {
      throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo guardar el alumno');
    }

    return toAlumnoDto(alumno);
  } catch (error) {
    await admin.auth.admin.deleteUser(userId);
    throw error;
  }
}

export async function getAlumnos(client: UserClient): Promise<AlumnoEstadoDto[]> {
  const { data, error } = await client
    .from('alumno_estado')
    .select('*')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudieron cargar los alumnos');
  }

  return data.map(toAlumnoEstadoDto);
}

export async function getAlumno(
  client: UserClient,
  id: string,
): Promise<AlumnoEstadoDto> {
  const { data, error } = await client
    .from('alumno_estado')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar el alumno');
  }

  if (!data) {
    throw new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }

  return toAlumnoEstadoDto(data);
}

export async function getAlumnoEstadoPorUsuario(
  client: UserClient,
  usuarioId: string,
): Promise<AlumnoEstadoDto> {
  const { data, error } = await client
    .from('alumno_estado')
    .select('*')
    .eq('usuario_id', usuarioId)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar tu estado');
  }

  if (!data) {
    throw new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }

  return toAlumnoEstadoDto(data);
}

export async function actualizarAlumno(
  client: UserClient,
  id: string,
  input: ActualizarAlumnoRequest,
): Promise<AlumnoEstadoDto> {
  const { data, error } = await client
    .from('alumno')
    .update({
      plan: input.plan,
      clases_por_periodo: input.clasesPorPeriodo,
      fecha_alta: input.fechaAlta,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el alumno');
  }

  if (!data) {
    throw new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }

  return getAlumno(client, id);
}

export async function darDeBajaAlumno(client: UserClient, id: string): Promise<void> {
  const { data, error } = await client
    .from('alumno')
    .update({ activo: false })
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo dar de baja al alumno');
  }

  if (!data) {
    throw new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }
}
