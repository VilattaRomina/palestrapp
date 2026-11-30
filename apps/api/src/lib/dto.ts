import type { AlumnoEstadoRow, AlumnoRow, AsistenciaRow, PagoRow } from '@pale/shared';
import type { AlumnoDto, AlumnoEstadoDto, AsistenciaDto, PagoDto } from '../types';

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

export function toAlumnoEstadoDto(row: AlumnoEstadoRow): AlumnoEstadoDto {
  return {
    id: row.id,
    usuarioId: row.usuario_id,
    nombre: row.nombre,
    email: row.email,
    plan: row.plan,
    clasesPorPeriodo: row.clases_por_periodo,
    fechaAlta: row.fecha_alta,
    activo: row.activo,
    clasesRestantes: row.clases_restantes,
    periodoVigente: row.periodo_vigente,
    estadoPeriodoVigente: row.estado_periodo_vigente,
    alDia: row.al_dia,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toPagoDto(row: PagoRow): PagoDto {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    periodo: row.periodo,
    monto: row.monto,
    fecha: row.fecha,
    estado: row.estado,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
