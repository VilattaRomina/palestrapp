import type { Rol } from '@pale/shared';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app';
import type { JwtVerifier } from './lib/jwt';
import type { AdminClient } from './lib/supabase';
import type { Env } from './types';

const userId = '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55';
const otroUsuarioId = '22222222-2222-4222-8222-222222222222';
const origen = 'https://app.example.com';

const env: Env = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role',
  SUPABASE_ANON_KEY: 'anon-key',
  CORS_ORIGIN: [origen],
  FRONTEND_URL: 'https://app.example.com',
};

function crearApp(
  rol: Rol,
  opciones: { alumnoActivo?: boolean; env?: Partial<Env> } = {},
) {
  const verifyJwt: JwtVerifier = vi.fn(() => Promise.resolve({ sub: userId }));
  const usuarioMaybeSingle = vi.fn().mockResolvedValue({
    data: { rol, email: `${rol}@example.com` },
    error: null,
  });
  const alumnoMaybeSingle = vi.fn().mockResolvedValue({
    data: { activo: opciones.alumnoActivo ?? true },
    error: null,
  });
  const from = vi.fn((tabla: string) => ({
    select: () => ({
      eq: () => ({
        maybeSingle: tabla === 'alumno' ? alumnoMaybeSingle : usuarioMaybeSingle,
      }),
    }),
  }));
  const admin = { from } as unknown as AdminClient;

  return createApp({ env: { ...env, ...opciones.env }, verifyJwt, admin });
}

function headers(token?: string) {
  return {
    Origin: origen,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function crearAppBootstrap(opciones: { filasProfe?: { id: string }[] } = {}) {
  const verifyJwt = vi.fn(() => Promise.resolve({ sub: userId }));
  const limit = vi.fn().mockResolvedValue({ data: opciones.filasProfe ?? [], error: null });
  const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
  const eq = vi.fn((columna: string) => (columna === 'rol' ? { limit } : { maybeSingle }));
  const single = vi.fn().mockResolvedValue({
    data: {
      id: userId,
      nombre: 'Profe',
      email: 'profe@example.com',
      rol: 'profe',
      created_at: '2026-11-30T10:00:00.000Z',
      updated_at: '2026-11-30T10:00:00.000Z',
    },
    error: null,
  });
  const insert = vi.fn(() => ({ select: () => ({ single }) }));
  const from = vi.fn(() => ({ select: () => ({ eq }), insert }));
  const createUser = vi.fn().mockResolvedValue({ data: { user: { id: userId } }, error: null });
  const deleteUser = vi.fn().mockResolvedValue({ data: {}, error: null });
  const admin = {
    from,
    auth: { admin: { createUser, deleteUser } },
  } as unknown as AdminClient;

  return {
    app: createApp({ env, verifyJwt, admin }),
    verifyJwt,
    createUser,
  };
}

describe('rutas de la API', () => {
  it('rechaza una request sin token', async () => {
    const respuesta = await crearApp('profe').request('/pagos', { headers: headers() });

    expect(respuesta.status).toBe(401);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
  });

  it('rechaza a un alumno inactivo aunque tenga JWT válido', async () => {
    const respuesta = await crearApp('alumno', { alumnoActivo: false }).request(
      '/boulders/disponibles',
      { headers: headers('token') },
    );

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({
      error: { code: 'FORBIDDEN', message: 'El alumno no está activo' },
    });
  });

  it('limita los intentos contra las rutas públicas de auth', async () => {
    const limit = vi.fn<(opciones: { key: string }) => Promise<{ success: boolean }>>();
    limit.mockResolvedValue({ success: false });
    const respuesta = await crearApp('profe', {
      env: { AUTH_RATE_LIMITER: { limit } },
    }).request('/auth/profe', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: 'Profe',
        email: 'profe@example.com',
        password: 'secreto-12345',
      }),
    });

    expect(respuesta.status).toBe(429);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'TOO_MANY_REQUESTS' } });
    expect(limit).toHaveBeenCalledTimes(1);
    expect(limit.mock.calls[0]?.[0].key.startsWith('auth:')).toBe(true);
  });

  it('valida el query antes de consultar los pagos', async () => {
    const respuesta = await crearApp('profe').request('/pagos?alumnoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno borre pagos', async () => {
    const respuesta = await crearApp('alumno').request('/pagos/id', {
      method: 'DELETE',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno consulte el estado de otro usuario', async () => {
    const respuesta = await crearApp('alumno').request(
      `/alumnos/estado?usuarioId=${otroUsuarioId}`,
      { headers: headers('token') },
    );

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno liste ejercicios', async () => {
    const respuesta = await crearApp('alumno').request('/ejercicios', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno cree ejercicios', async () => {
    const respuesta = await crearApp('alumno').request('/ejercicios', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Prueba', categoria: 'fuerza', medida: 'repeticiones' }),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno edite o elimine ejercicios', async () => {
    const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
    const edit = await crearApp('alumno').request(`/ejercicios/${id}`, {
      method: 'PATCH',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Prueba', categoria: 'fuerza', medida: 'repeticiones' }),
    });
    const del = await crearApp('alumno').request(`/ejercicios/${id}`, {
      method: 'DELETE',
      headers: headers('token'),
    });

    expect(edit.status).toBe(403);
    expect(await edit.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
    expect(del.status).toBe(403);
    expect(await del.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al crear un ejercicio', async () => {
    const respuesta = await crearApp('profe').request('/ejercicios', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: '', categoria: 'otra', medida: 'ninguna' }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el cuerpo al guardar una rutina', async () => {
    const respuesta = await crearApp('profe').request('/rutinas', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ alumnoId: 'invalido', nombre: '', grupos: [] }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el query de rutinas por alumno', async () => {
    const respuesta = await crearApp('profe').request('/rutinas?alumnoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno duplique rutinas', async () => {
    const respuesta = await crearApp('alumno').request('/rutinas/id/duplicar', {
      method: 'POST',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno cree muros', async () => {
    const respuesta = await crearApp('alumno').request('/muros', {
      method: 'POST',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al crear un muro', async () => {
    const respuesta = await crearApp('profe').request('/muros', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: '' }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno elimine fotos de muros', async () => {
    const respuesta = await crearApp('alumno').request('/muros/fotos/id', {
      method: 'DELETE',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno cree boulders', async () => {
    const respuesta = await crearApp('alumno').request('/boulders', {
      method: 'POST',
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('impide que un alumno cambie la visibilidad de un boulder', async () => {
    const respuesta = await crearApp('alumno').request(
      '/boulders/3f2504e0-4f89-41d3-9a0c-0305e82c3301/visibilidad',
      {
        method: 'PATCH',
        headers: { ...headers('token'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: false }),
      },
    );

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al cambiar la visibilidad', async () => {
    const respuesta = await crearApp('profe').request(
      '/boulders/3f2504e0-4f89-41d3-9a0c-0305e82c3301/visibilidad',
      {
        method: 'PATCH',
        headers: { ...headers('token'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: 'no' }),
      },
    );

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el cuerpo al guardar un boulder', async () => {
    const respuesta = await crearApp('profe').request('/boulders', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ muroFotoId: 'invalido', nombre: '', grado: '9z', marcadores: [] }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el query de boulders por foto', async () => {
    const respuesta = await crearApp('profe').request('/boulders?muroFotoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que un alumno cree, edite o elimine mediciones', async () => {
    const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
    const payload = JSON.stringify({
      alumnoId: '11111111-1111-4111-8111-111111111111',
      fecha: '2026-12-21',
      tipo: 'tindeq_fuerza_maxima',
      valorNumerico: 40,
    });

    const crear = await crearApp('alumno').request('/mediciones', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: payload,
    });
    const editar = await crearApp('alumno').request(`/mediciones/${id}`, {
      method: 'PATCH',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: payload,
    });
    const eliminar = await crearApp('alumno').request(`/mediciones/${id}`, {
      method: 'DELETE',
      headers: headers('token'),
    });

    expect(crear.status).toBe(403);
    expect(editar.status).toBe(403);
    expect(eliminar.status).toBe(403);
    expect(await crear.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
    expect(await editar.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
    expect(await eliminar.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el query de mediciones por alumno', async () => {
    const respuesta = await crearApp('profe').request('/mediciones?alumnoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el cuerpo al crear una medición', async () => {
    const respuesta = await crearApp('profe').request('/mediciones', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        alumnoId: 'invalido',
        fecha: '1999-01-01',
        tipo: 'Tipo Inválido',
        bordeMm: 500,
      }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('solo permite que el alumno registre su propia asistencia', async () => {
    const respuesta = await crearApp('profe').request('/asistencias/mia', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida el cuerpo al registrar la asistencia del alumno', async () => {
    const respuesta = await crearApp('alumno').request('/asistencias/mia', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ rutinaId: 'invalida' }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('impide que el alumno anule asistencias', async () => {
    const respuesta = await crearApp('alumno').request(
      '/asistencias/3f2504e0-4f89-41d3-9a0c-0305e82c3301/anular',
      {
        method: 'POST',
        headers: { ...headers('token'), 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      },
    );

    expect(respuesta.status).toBe(403);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('valida la anulación de una asistencia', async () => {
    const idInvalido = await crearApp('profe').request('/asistencias/invalida/anular', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const motivoVacio = await crearApp('profe').request(
      '/asistencias/3f2504e0-4f89-41d3-9a0c-0305e82c3301/anular',
      {
        method: 'POST',
        headers: { ...headers('token'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo: '   ' }),
      },
    );

    expect(idInvalido.status).toBe(400);
    expect(motivoVacio.status).toBe(400);
    expect(await idInvalido.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
    expect(await motivoVacio.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('valida el query de asistencias por alumno', async () => {
    const respuesta = await crearApp('profe').request('/asistencias?alumnoId=invalido', {
      headers: headers('token'),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('ya no expone el registro ni el borrado físico de asistencias', async () => {
    const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
    const crear = await crearApp('profe').request('/asistencias', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ alumnoId: id, fecha: '2026-12-21' }),
    });
    const borrar = await crearApp('profe').request(`/asistencias/${id}`, {
      method: 'DELETE',
      headers: headers('token'),
    });
    const editar = await crearApp('profe').request(`/asistencias/${id}`, {
      method: 'PATCH',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ fecha: '2026-12-21' }),
    });

    expect(crear.status).toBe(404);
    expect(borrar.status).toBe(404);
    expect(editar.status).toBe(404);
    expect(await crear.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
    expect(await borrar.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
    expect(await editar.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });

  it('no permite fechas futuras en las mediciones', async () => {
    const manana = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const respuesta = await crearApp('profe').request('/mediciones', {
      method: 'POST',
      headers: { ...headers('token'), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        alumnoId: '11111111-1111-4111-8111-111111111111',
        fecha: manana,
        tipo: 'tindeq_fuerza_maxima',
        valorNumerico: 40,
      }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });
});

describe('rutas públicas de auth', () => {
  it('responde el estado del setup sin token y sin verificar el JWT', async () => {
    const { app, verifyJwt } = crearAppBootstrap();

    const respuesta = await app.request('/auth/setup', { headers: headers() });

    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toEqual({ hayProfe: false });
    expect(verifyJwt).not.toHaveBeenCalled();
  });

  it('avisa que ya hay un profe', async () => {
    const { app } = crearAppBootstrap({
      filasProfe: [{ id: '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55' }],
    });

    const respuesta = await app.request('/auth/setup', { headers: headers() });

    expect(await respuesta.json()).toEqual({ hayProfe: true });
  });

  it('permite crear el profe inicial sin token', async () => {
    const { app, verifyJwt, createUser } = crearAppBootstrap();

    const respuesta = await app.request('/auth/profe', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Profe', email: 'profe@example.com', password: 'secreto-12345' }),
    });

    expect(respuesta.status).toBe(201);
    expect(await respuesta.json()).toMatchObject({
      email: 'profe@example.com',
      rol: 'profe',
    });
    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({ email_confirm: true }),
    );
    expect(verifyJwt).not.toHaveBeenCalled();
  });

  it('valida el cuerpo del alta de profe', async () => {
    const { app } = crearAppBootstrap();

    const respuesta = await app.request('/auth/profe', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: '', email: 'no-es-un-email', password: 'corto' }),
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('no permite crear otro profe cuando ya existe', async () => {
    const { app, createUser } = crearAppBootstrap({
      filasProfe: [{ id: '7d2f8b3a-0c4e-4e51-9d2a-6f1b8c3e4a55' }],
    });

    const respuesta = await app.request('/auth/profe', {
      method: 'POST',
      headers: { ...headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Otro', email: 'otro@example.com', password: 'secreto-12345' }),
    });

    expect(respuesta.status).toBe(409);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'PROFE_YA_EXISTE' } });
    expect(createUser).not.toHaveBeenCalled();
  });

  it('sigue pidiendo token en las rutas protegidas', async () => {
    const { app } = crearAppBootstrap();

    const respuesta = await app.request('/alumnos', { headers: headers() });

    expect(respuesta.status).toBe(401);
    expect(await respuesta.json()).toMatchObject({ error: { code: 'UNAUTHENTICATED' } });
  });
});
