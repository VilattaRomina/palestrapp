import { ApiError } from '../lib/errors';
import { toAlumnoDto } from '../lib/dto';
import type { AdminClient } from '../lib/supabase';
import type { CrearAlumnoRequest } from '../schemas/alumnos';
import type { AlumnoDto } from '../types';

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

  if (authError || !authUser.user) {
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
