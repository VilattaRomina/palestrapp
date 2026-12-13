import { describe, expect, it, vi } from 'vitest';
import { clasificarErrorEnlace, ejecutarUnaVez, leerParametrosEnlace } from './enlace';

describe('leerParametrosEnlace', () => {
  it('lee un token de invitación', () => {
    const params = new URLSearchParams('token_hash=abc123&type=invite');

    expect(leerParametrosEnlace(params)).toEqual({ token_hash: 'abc123', type: 'invite' });
  });

  it('lee un token de recuperación', () => {
    const params = new URLSearchParams('token_hash=rec456&type=recovery');

    expect(leerParametrosEnlace(params)).toEqual({ token_hash: 'rec456', type: 'recovery' });
  });

  it('devuelve null si falta token_hash', () => {
    const params = new URLSearchParams('type=invite');

    expect(leerParametrosEnlace(params)).toBeNull();
  });

  it('devuelve null si el type no es conocido', () => {
    const params = new URLSearchParams('token_hash=abc123&type=magiclink');

    expect(leerParametrosEnlace(params)).toBeNull();
  });
});

describe('clasificarErrorEnlace', () => {
  it('marca como vencido un token expirado', () => {
    expect(clasificarErrorEnlace({ code: 'otp_expired', message: 'Token expired' }).motivo).toBe(
      'vencido',
    );
  });

  it('marca como vencido un token ya usado', () => {
    expect(clasificarErrorEnlace({ message: 'Token has already been used' }).motivo).toBe(
      'vencido',
    );
  });

  it('marca como inválido un token desconocido', () => {
    expect(clasificarErrorEnlace({ message: 'Invalid token' }).motivo).toBe('invalido');
  });

  it('marca como límite cuando hay demasiados intentos', () => {
    expect(clasificarErrorEnlace({ message: 'Too many requests' }).motivo).toBe('limite');
  });
});

describe('ejecutarUnaVez', () => {
  it('verifica una sola vez aunque se llame varias veces', async () => {
    const verificar = vi.fn(() => Promise.resolve('ok'));
    const unaVez = ejecutarUnaVez(verificar);

    const [primero, segundo] = await Promise.all([unaVez(), unaVez()]);

    expect(verificar).toHaveBeenCalledTimes(1);
    expect(primero).toBe('ok');
    expect(segundo).toBe('ok');
  });
});
