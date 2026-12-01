import { describe, expect, it } from 'vitest';
import { mensajeInvitacion, urlWhatsApp } from './invitacion';

describe('mensajeInvitacion', () => {
  it('incluye el nombre y el link de invitación', () => {
    const mensaje = mensajeInvitacion('Sofía', 'https://app.example.com/crear-contrasena?token=abc');

    expect(mensaje).toContain('Sofía');
    expect(mensaje).toContain('https://app.example.com/crear-contrasena?token=abc');
  });

  it('funciona sin nombre', () => {
    const mensaje = mensajeInvitacion('', 'https://app.example.com/crear-contrasena');

    expect(mensaje).toContain('https://app.example.com/crear-contrasena');
  });
});

describe('urlWhatsApp', () => {
  it('codifica el mensaje para wa.me', () => {
    const url = urlWhatsApp('hola mundo & link');

    expect(url).toBe('https://wa.me/?text=hola%20mundo%20%26%20link');
  });
});
