import { describe, expect, it } from 'vitest';
import {
  MAX_GIF_BYTES,
  MAX_IMAGEN_BYTES,
  MAX_VIDEO_BYTES,
  esVideoUrl,
  extensionMedia,
  validarMedia,
} from './media';

describe('esVideoUrl', () => {
  it('detecta videos por la extensión del path', () => {
    expect(esVideoUrl('https://cdn.test/ejercicios/abc.mp4')).toBe(true);
    expect(esVideoUrl('https://cdn.test/ejercicios/abc.WEBM?token=1')).toBe(true);
    expect(esVideoUrl('https://cdn.test/ejercicios/abc.mov')).toBe(true);
  });

  it('trata imágenes y GIFs como no-video', () => {
    expect(esVideoUrl('https://cdn.test/ejercicios/abc.gif')).toBe(false);
    expect(esVideoUrl('https://cdn.test/ejercicios/abc.jpg')).toBe(false);
    expect(esVideoUrl('https://cdn.test/ejercicios/abc.webp')).toBe(false);
  });
});

describe('extensionMedia', () => {
  it('mapea los tipos soportados', () => {
    expect(extensionMedia('image/jpeg', 'foto.jpeg')).toBe('jpg');
    expect(extensionMedia('image/gif', 'demo.gif')).toBe('gif');
    expect(extensionMedia('video/mp4', 'demo.mp4')).toBe('mp4');
    expect(extensionMedia('video/webm', 'demo.webm')).toBe('webm');
  });

  it('usa la extensión del nombre como respaldo', () => {
    expect(extensionMedia('application/octet-stream', 'demo.MP4')).toBe('mp4');
    expect(extensionMedia('application/octet-stream', 'sin-extension')).toBe('bin');
  });
});

describe('validarMedia', () => {
  it('acepta imágenes y GIFs dentro del límite', () => {
    expect(validarMedia({ type: 'image/png', size: MAX_IMAGEN_BYTES, name: 'a.png' })).toBeNull();
    expect(validarMedia({ type: 'image/gif', size: MAX_GIF_BYTES, name: 'a.gif' })).toBeNull();
  });

  it('rechaza imágenes y GIFs que superan el límite', () => {
    expect(
      validarMedia({ type: 'image/png', size: MAX_IMAGEN_BYTES + 1, name: 'a.png' }),
    ).not.toBeNull();
    expect(
      validarMedia({ type: 'image/gif', size: MAX_GIF_BYTES + 1, name: 'a.gif' }),
    ).not.toBeNull();
  });

  it('acepta videos dentro del límite y rechaza los que lo superan', () => {
    expect(validarMedia({ type: 'video/mp4', size: MAX_VIDEO_BYTES, name: 'a.mp4' })).toBeNull();
    expect(
      validarMedia({ type: 'video/webm', size: MAX_VIDEO_BYTES + 1, name: 'a.webm' }),
    ).not.toBeNull();
  });

  it('rechaza formatos no soportados', () => {
    expect(validarMedia({ type: 'application/pdf', size: 10, name: 'a.pdf' })).not.toBeNull();
  });
});
