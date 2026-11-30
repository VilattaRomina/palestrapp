import { ApiError, apiErrorDeAuth } from '../lib/errors';
import { toUsuarioDto } from '../lib/dto';
import type { AdminClient } from '../lib/supabase';
import type { CrearProfeRequest } from '../schemas/auth';
import type { UsuarioDto } from '../types';

export async function hayProfe(admin: AdminClient): Promise<boolean> {
  const { data, error } = await admin
    .from('usuario')
    .select('id')
    .eq('rol', 'profe')
    .limit(1);

  if (error || !data) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo verificar el estado del setup');
  }

  return data.length > 0;
}

export async function crearProfeInicial(
  admin: AdminClient,
  input: CrearProfeRequest,
): Promise<UsuarioDto> {
  if (await hayProfe(admin)) {
    throw new ApiError(409, 'PROFE_YA_EXISTE', 'Ya existe un profe en la aplicación');
  }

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
    const { data: usuario, error: usuarioError } = await admin
      .from('usuario')
      .insert({
        id: userId,
        nombre: input.nombre,
        email: input.email,
        rol: 'profe',
      })
      .select()
      .single();

    if (usuarioError || !usuario) {
      if (usuarioError?.code === '23505') {
        throw new ApiError(409, 'PROFE_YA_EXISTE', 'Ya existe un profe en la aplicación');
      }

      throw new ApiError(500, 'INTERNAL_ERROR', 'No se pudo guardar el profe');
    }

    return toUsuarioDto(usuario);
  } catch (error) {
    await admin.auth.admin.deleteUser(userId);
    throw error;
  }
}
