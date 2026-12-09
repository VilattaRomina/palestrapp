import { ApiError, apiErrorDeAuth } from '../lib/errors';
import { toAlumnoDto, toAlumnoEstadoDto } from '../lib/dto';
import type { AdminClient, UserClient } from '../lib/supabase';
import type { ActualizarAlumnoRequest, CrearAlumnoRequest } from '../schemas/alumnos';
import type { AlumnoEstadoDto, CrearAlumnoResponse, Env } from '../types';

export interface OpcionesCrearAlumno {
  frontendUrl: string;
  enviarEmailInvitacion: boolean;
}

export function opcionesDesdeEnv(env: Env): OpcionesCrearAlumno {
  return {
    frontendUrl: env.FRONTEND_URL,
    enviarEmailInvitacion: env.INVITACION_ENVIA_EMAIL === 'true',
  };
}

function rutaCrearContrasena(frontendUrl: string): string {
  return `${frontendUrl.replace(/\/$/, '')}/crear-contrasena`;
}

/**
 * Alta de alumno sin contraseña: crea el usuario en Auth mediante un link de
 * invitación (generateLink tipo 'invite') y devuelve el link para que el profe
 * lo comparta. El alumno define su contraseña al abrirlo en /crear-contrasena.
 * Con INVITACION_ENVIA_EMAIL='true', además Supabase manda la invitación por
 * email (requiere SMTP propio configurado en Supabase).
 */
export async function crearAlumno(
  admin: AdminClient,
  input: CrearAlumnoRequest,
  opciones: OpcionesCrearAlumno,
): Promise<CrearAlumnoResponse> {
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

  const redirectTo = rutaCrearContrasena(opciones.frontendUrl);

  if (opciones.enviarEmailInvitacion) {
    const { error: invitacionError } = await admin.auth.admin.inviteUserByEmail(
      input.email,
      { redirectTo },
    );

    if (invitacionError) {
      throw apiErrorDeAuth(invitacionError);
    }
  }

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'invite',
    email: input.email,
    options: { redirectTo },
  });

  if (linkError) {
    throw apiErrorDeAuth(linkError);
  }

  if (!linkData?.properties.action_link) {
    throw new ApiError(500, 'AUTH_USER_ERROR', 'No se pudo generar el link de invitación');
  }

  const linkInvitacion = linkData.properties.action_link;
  const userId = linkData.user.id;

  try {
    const { error: usuarioError } = await admin.from('usuario').insert({
      id: userId,
      nombre: input.nombre,
      apellido: input.apellido,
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

    return { alumno: toAlumnoDto(alumno), linkInvitacion };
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

function errorActualizarAlumno(code: string): ApiError {
  if (code === 'FORBIDDEN') {
    return new ApiError(403, 'FORBIDDEN', 'No tenés permiso para modificar alumnos');
  }

  if (code === 'ALUMNO_NO_ENCONTRADO') {
    return new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }

  if (code === 'ALUMNO_INVALIDO') {
    return new ApiError(400, 'ALUMNO_INVALIDO', 'Revisá el nombre, apellido y datos del alumno');
  }

  return new ApiError(500, 'INTERNAL_ERROR', 'No se pudo actualizar el alumno');
}

export async function actualizarAlumno(
  client: UserClient,
  id: string,
  input: ActualizarAlumnoRequest,
): Promise<AlumnoEstadoDto> {
  const { error } = await client.rpc('actualizar_alumno', {
    p_alumno_id: id,
    p_nombre: input.nombre,
    p_apellido: input.apellido,
    p_plan: input.plan,
    p_clases_por_periodo: input.clasesPorPeriodo,
    p_fecha_alta: input.fechaAlta,
  });

  if (error) {
    throw errorActualizarAlumno(error.message);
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
