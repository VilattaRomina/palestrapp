import type { AlumnoRow, AsistenciaRow } from '@pale/shared';
import type { AlumnoDto, AsistenciaDto } from '../types';

export function toAlumnoDto(row: AlumnoRow): AlumnoDto {
  return {
    id: row.id,
    usuarioId: row.usuario_id,
    plan: row.plan,
    clasesPorPeriodo: row.clases_por_periodo,
    fechaAlta: row.fecha_alta,
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toAsistenciaDto(row: AsistenciaRow): AsistenciaDto {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    fecha: row.fecha,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
