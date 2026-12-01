import { describe, expect, it, vi } from 'vitest';
import type { AdminClient } from '../lib/supabase';
import { crearProfeInicial, hayProfe } from './auth';

const id = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const usuario = {
  id,
  nombre: 'Profe',
  email: 'profe@example.com',
  rol: 'profe',
  created_at: '2026-11-30T10:00:00.000Z',
  updated_at: '2026-11-30T10:00:00.000Z',
};

interface AdminOptions {
  filasProfe?: { id: string }[];
  usuarioExistente?: { id: string } | null;
  insertError?: { code?: string } | null;
}

function crearAdmin(opciones: AdminOptions = {}) {
  const limit = vi.fn().mockResolvedValue({ data: opciones.filasProfe ?? [], error: null });
  const maybeSingle = vi.fn().mockResolvedValue({
    data: opciones.usuarioExistente ?? null,
    error: null,
  });
  const eq = vi.fn((columna: string) =>
    columna === 'rol' ? { limit } : { maybeSingle },
  );
  const single = vi.fn().mockResolvedValue({
    data: opciones.insertError ? null : usuario,
    error: opciones.insertError ?? null,
  });
  const insert = vi.fn(() => ({ select: () => ({ single }) }));
  const from = vi.fn(() => ({ select: () => ({ eq }), insert }));

  const createUser = vi.fn().mockResolvedValue({ data: { user: { id } }, error: null });
  const deleteUser = vi.fn().mockResolvedValue({ data: {}, error: null });
  const auth = { admin: { createUser, deleteUser } };

  return {
    admin: { from, auth } as unknown as AdminClient,
    eq,
    insert,
    createUser,
    deleteUser,
  };
}

describe('hayProfe', () => {
  it('devuelve false cuando no hay ningún profe', async () => {
    const { admin, eq } = crearAdmin();

    await expect(hayProfe(admin)).resolves.toBe(false);
    expect(eq).toHaveBeenCalledWith('rol', 'profe');
  });

  it('devuelve true cuando ya existe un profe', async () => {
    const { admin } = crearAdmin({ filasProfe: [{ id }] });

    await expect(hayProfe(admin)).resolves.toBe(true);
  });
});

describe('crearProfeInicial', () => {
  const input = {
    nombre: 'Profe',
    email: 'profe@example.com',
    password: 'secreto-12345',
  };

  it('crea el auth user y la fila de usuario con rol profe', async () => {
    const { admin, createUser, insert } = crearAdmin();

    const resultado = await crearProfeInicial(admin, input);

    expect(createUser).toHaveBeenCalledWith({
      email: 'profe@example.com',
      password: 'secreto-12345',
      email_confirm: true,
    });
    expect(insert).toHaveBeenCalledWith({
      id,
      nombre: 'Profe',
      email: 'profe@example.com',
      rol: 'profe',
    });
    expect(resultado).toMatchObject({ id, rol: 'profe' });
  });

  it('rechaza si ya existe un profe', async () => {
    const { admin, createUser } = crearAdmin({ filasProfe: [{ id }] });

    await expect(crearProfeInicial(admin, { ...input, email: 'otro@example.com' })).rejects
      .toMatchObject({ status: 409, code: 'PROFE_YA_EXISTE' });
    expect(createUser).not.toHaveBeenCalled();
  });

  it('rechaza si el email ya está en uso', async () => {
    const { admin, createUser } = crearAdmin({ usuarioExistente: { id } });

    await expect(crearProfeInicial(admin, input)).rejects.toMatchObject({
      status: 409,
      code: 'USUARIO_YA_EXISTE',
    });
    expect(createUser).not.toHaveBeenCalled();
  });

  it('revierte el auth user si el insert falla', async () => {
    const { admin, deleteUser } = crearAdmin({ insertError: { code: 'OTHER' } });

    await expect(crearProfeInicial(admin, input)).rejects.toMatchObject({ status: 500 });
    expect(deleteUser).toHaveBeenCalledWith(id);
  });

  it('devuelve PROFE_YA_EXISTE si dos bootstraps ganan a la vez', async () => {
    const { admin, deleteUser } = crearAdmin({ insertError: { code: '23505' } });

    await expect(crearProfeInicial(admin, input)).rejects.toMatchObject({
      status: 409,
      code: 'PROFE_YA_EXISTE',
    });
    expect(deleteUser).toHaveBeenCalledWith(id);
  });

  it('devuelve un error claro si el email ya existe en Auth', async () => {
    const { admin, createUser } = crearAdmin();
    createUser.mockResolvedValueOnce({
      data: { user: null },
      error: {
        code: 'email_exists',
        message: 'A user with this email address has already been registered',
      },
    });

    await expect(crearProfeInicial(admin, input)).rejects.toMatchObject({
      status: 409,
      code: 'USUARIO_YA_EXISTE',
    });
  });

  it('avisa si la contraseña es demasiado común', async () => {
    const { admin, createUser } = crearAdmin();
    createUser.mockResolvedValueOnce({
      data: { user: null },
      error: { code: 'weak_password', message: 'Password is too weak' },
    });

    await expect(crearProfeInicial(admin, input)).rejects.toMatchObject({
      status: 400,
      code: 'PASSWORD_DEBIL',
    });
  });
});
