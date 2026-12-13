import { ApiError, apiErrorDeAuth } from '../lib/errors';
import { toAlumnoDto, toAlumnoEstadoDto } from '../lib/dto';
import type { AdminClient, UserClient } from '../lib/supabase';
import type { ActualizarAlumnoRequest, CrearAlumnoRequest } from '../schemas/alumnos';
import type {
  AlumnoEstadoDto,
  CrearAlumnoResponse,
  Env,
  RegenerarInvitacionResponse,
} from '../types';

export interface OpcionesCrearAlumno {
  frontendUrl: string;
}

type TipoEnlace = 'invite' | 'recovery';

interface LinkGenerado {
  userId: string;
  linkInvitacion: string;
}

export function opcionesDesdeEnv(env: Env): OpcionesCrearAlumno {
  return { frontendUrl: env.FRONTEND_URL };
}

/**
 * Arma un link propio con el token hash en la query. La app nunca entrega el
 * action_link de Supabase: ese link verifica el token al abrirse (incluso ante
 * una vista previa o un antivirus) y lo gasta antes de que el alumno lo use.
 * Con token_hash, la verificación ocurre recién cuando la persona toca
 * "Continuar" en la app.
 */
export function urlEnlace(
  frontendUrl: string,
  ruta: string,
  tokenHash: string,
  tipo: TipoEnlace,
): string {
  const url = new URL(`${frontendUrl.replace(/\/$/, '')}${ruta}`);
  url.searchParams.set('token_hash', tokenHash);
  url.searchParams.set('type', tipo);

  return url.toString();
}

/**
 * Genera un link de invitación con generateLink y devuelve la URL propia.
 * Si la cuenta de Auth ya está confirmada (por ejemplo, porque el alumno ya
 * definió su contraseña), genera un link de recuperación como fallback.
 */
async function generarLinkInvitacion(
  admin: AdminClient,
  email: string,
  frontendUrl: string,
): Promise<LinkGenerado> {
  const { data, error } = await admin.auth.admin.generateLink({ type: 'invite', email });

  if (!error && data && data.properties.hashed_token) {
    return {
      userId: data.user.id,
      linkInvitacion: urlEnlace(
        frontendUrl,
        '/crear-contrasena',
        data.properties.hashed_token,
        'invite',
      ),
    };
  }

  const cuentaConfirmada =
    error?.code === 'email_exists' || error?.code === 'user_already_exists';

  if (cuentaConfirmada) {
    const { data: recovery, error: recoveryError } = await admin.auth.admin.generateLink({
      type: 'recovery',
      email,
    });

    if (recoveryError) {
      throw apiErrorDeAuth(recoveryError);
    }

    if (!recovery || !recovery.properties.hashed_token) {
      throw new ApiError(500, 'AUTH_USER_ERROR', 'No se pudo generar el link de invitación');
    }

    return {
      userId: recovery.user.id,
      linkInvitacion: urlEnlace(
        frontendUrl,
        '/restablecer-contrasena',
        recovery.properties.hashed_token,
        'recovery',
      ),
    };
  }

  if (error) {
    throw apiErrorDeAuth(error);
  }

  throw new ApiError(500, 'AUTH_USER_ERROR', 'No se pudo generar el link de invitación');
}

/**
 * Alta de alumno sin contraseña: crea el usuario en Auth mediante un link de
 * invitación (generateLink tipo 'invite') y devuelve el link propio para que el
 * profe lo comparta. El alumno define su contraseña al abrirlo en
 * /crear-contrasena. Cada link nuevo invalida el anterior.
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

  const { userId, linkInvitacion } = await generarLinkInvitacion(
    admin,
    input.email,
    opciones.frontendUrl,
  );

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

/**
 * Regenera el link de un alumno existente. Cada llamada emite un token nuevo e
 * invalida el anterior (Supabase reutiliza el mismo canal de verificación).
 */
export async function regenerarInvitacion(
  admin: AdminClient,
  alumnoId: string,
  opciones: OpcionesCrearAlumno,
): Promise<RegenerarInvitacionResponse> {
  const { data, error } = await admin
    .from('alumno_estado')
    .select('email')
    .eq('id', alumnoId)
    .maybeSingle();

  if (error) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo cargar el alumno');
  }

  if (!data) {
    throw new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }

  const { linkInvitacion } = await generarLinkInvitacion(
    admin,
    data.email,
    opciones.frontendUrl,
  );

  return { linkInvitacion };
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
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo eliminar al alumno');
  }

  if (!data) {
    throw new ApiError(404, 'ALUMNO_NO_ENCONTRADO', 'No se encontró el alumno');
  }
}
