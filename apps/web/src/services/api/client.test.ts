import { z } from 'zod';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequestPublic, apiRequestVoid } from './client';

const { mockGetSession } = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
}));

vi.mock('@/lib/env', () => ({
  env: { VITE_API_URL: 'https://api.example.com/' },
}));

vi.mock('../supabase', () => ({
  supabase: { auth: { getSession: mockGetSession } },
}));

const fetchMock = vi.fn();

beforeEach(() => {
  mockGetSession.mockResolvedValue({
    data: { session: { access_token: 'token' } },
    error: null,
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('apiRequestVoid', () => {
  it('envía el token y acepta respuestas 204 sin cuerpo', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiRequestVoid('/pagos/id', { method: 'DELETE' })).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith('https://api.example.com/pagos/id', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token',
      },
      body: null,
    });
  });

  it('traduce los errores de la API', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Sin permiso' } }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(apiRequestVoid('/pagos/id', { method: 'DELETE' })).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
      message: 'Sin permiso',
    });
  });
});

describe('apiRequestPublic', () => {
  it('envía la request sin token y sin tocar la sesión', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ hayProfe: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const resultado = await apiRequestPublic(
      '/auth/setup',
      z.object({ hayProfe: z.boolean() }),
    );

    expect(resultado).toEqual({ hayProfe: false });
    expect(mockGetSession).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith('https://api.example.com/auth/setup', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: null,
    });
  });

  it('postea el cuerpo y traduce los errores', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ error: { code: 'PROFE_YA_EXISTE', message: 'Ya existe' } }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const body = { nombre: 'Profe', email: 'profe@example.com', password: 'secreto123' };

    await expect(apiRequestPublic('/auth/profe', z.unknown(), { method: 'POST', body })).rejects
      .toMatchObject({ status: 409, code: 'PROFE_YA_EXISTE' });
    expect(fetchMock).toHaveBeenCalledWith('https://api.example.com/auth/profe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  });
});
