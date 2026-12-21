import { esGradoValido } from '@pale/shared';
import type {
  AlumnoEstadoRow,
  AlumnoRow,
  AsistenciaRow,
  BoulderMarcadorRow,
  BoulderRow,
  EjercicioRow,
  MedicionRow,
  MedicionTipoRow,
  MuroFotoRow,
  MuroRow,
  PagoRow,
  RutinaEjercicioRow,
  RutinaGrupoRow,
  RutinaRow,
  UsuarioRow,
} from '@pale/shared';
import { ApiError } from './errors';
import type {
  AlumnoDto,
  AlumnoEstadoDto,
  AlumnoOpcionDto,
  AsistenciaDto,
  BoulderDto,
  BoulderListadoDto,
  EjercicioDto,
  MarcadorDto,
  MedicionDto,
  MuroDto,
  MuroFotoDto,
  MuroFotoGaleriaDto,
  PagoDto,
  RutinaDto,
  RutinaEjercicioDto,
  RutinaGrupoDto,
  RutinaResumenDto,
  TipoMedicionDto,
  UsuarioDto,
} from '../types';

export function toUsuarioDto(row: UsuarioRow): UsuarioDto {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    rol: row.rol,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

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
    ...(row.anulada_en === null ? {} : { anuladaEn: row.anulada_en }),
    ...(row.anulada_por === null ? {} : { anuladaPor: row.anulada_por }),
    ...(row.motivo_anulacion === null ? {} : { motivoAnulacion: row.motivo_anulacion }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toAlumnoEstadoDto(row: AlumnoEstadoRow): AlumnoEstadoDto {
  return {
    id: row.id,
    usuarioId: row.usuario_id,
    nombre: row.nombre,
    apellido: row.apellido,
    email: row.email,
    plan: row.plan,
    clasesPorPeriodo: row.clases_por_periodo,
    fechaAlta: row.fecha_alta,
    activo: row.activo,
    clasesRestantes: row.clases_restantes,
    periodoVigente: row.periodo_vigente,
    estadoPeriodoVigente: row.estado_periodo_vigente,
    alDia: row.al_dia,
    asistioHoy: row.asistio_hoy,
    asistenciasPeriodo: row.asistencias_periodo,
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

export function toEjercicioDto(
  row: EjercicioRow,
  rutinasCount = 0,
): EjercicioDto {
  return {
    id: row.id,
    nombre: row.nombre,
    categoria: row.categoria,
    medida: row.medida,
    esBase: row.es_base,
    activo: row.activo,
    rutinasCount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toRutinaDto(row: RutinaRow): RutinaDto {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    nombre: row.nombre,
    activa: row.activa,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toRutinaResumenDto(
  row: RutinaRow,
  ejerciciosCount: number,
): RutinaResumenDto {
  return {
    ...toRutinaDto(row),
    ejerciciosCount,
  };
}

export function toRutinaGrupoDto(row: RutinaGrupoRow): RutinaGrupoDto {
  return {
    id: row.id,
    rutinaId: row.rutina_id,
    titulo: row.titulo,
    ...(row.nota === null ? {} : { nota: row.nota }),
    orden: row.orden,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toRutinaEjercicioDto(
  row: RutinaEjercicioRow,
  ejercicio?: { nombre: string },
): RutinaEjercicioDto {
  return {
    id: row.id,
    rutinaId: row.rutina_id,
    grupoId: row.grupo_id,
    ejercicioId: row.ejercicio_id,
    ...(row.nombre_libre === null ? {} : { nombreLibre: row.nombre_libre }),
    ejercicioNombre: ejercicio?.nombre ?? row.nombre_libre ?? 'Ejercicio',
    orden: row.orden,
    series: row.series,
    ...(row.repeticiones === null ? {} : { repeticiones: row.repeticiones }),
    ...(row.duracion === null ? {} : { duracion: row.duracion }),
    ...(row.descanso === null ? {} : { descanso: row.descanso }),
    ...(row.notas === null ? {} : { notas: row.notas }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toAlumnoOpcionDto(row: AlumnoEstadoRow): AlumnoOpcionDto {
  return {
    id: row.id,
    nombre: row.nombre,
    apellido: row.apellido,
    email: row.email,
  };
}

export function toMuroDto(row: MuroRow): MuroDto {
  return {
    id: row.id,
    nombre: row.nombre,
    ...(row.descripcion === null ? {} : { descripcion: row.descripcion }),
    activo: row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toMuroFotoDto(row: MuroFotoRow): MuroFotoDto {
  return {
    id: row.id,
    muroId: row.muro_id,
    path: row.path,
    thumbPath: row.thumb_path,
    orden: row.orden,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface MuroFotoGaleriaJoinRow extends MuroFotoRow {
  muro: { id: string; nombre: string; activo: boolean } | null;
}

export function toMuroFotoGaleriaDto(
  row: MuroFotoGaleriaJoinRow,
): MuroFotoGaleriaDto | null {
  if (!row.muro) {
    return null;
  }

  return {
    ...toMuroFotoDto(row),
    muroNombre: row.muro.nombre,
  };
}

export function toMarcadorDto(row: BoulderMarcadorRow): MarcadorDto {
  return {
    id: row.id,
    boulderId: row.boulder_id,
    tipo: row.tipo,
    x: row.x,
    y: row.y,
    rx: row.rx,
    ry: row.ry,
  };
}

export function toBoulderDto(row: BoulderRow): BoulderDto {
  if (!esGradoValido(row.grado)) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'El boulder tiene un grado inválido');
  }

  return {
    id: row.id,
    muroFotoId: row.muro_foto_id,
    nombre: row.nombre,
    grado: row.grado,
    activo: row.activo,
    visible: row.visible,
    ...(row.fecha_vencimiento === null ? {} : { fechaVencimiento: row.fecha_vencimiento }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface BoulderListadoJoinRow extends BoulderRow {
  muro_foto: {
    id: string;
    muro_id: string;
    orden: number;
    path: string;
    thumb_path: string;
    muro: { id: string; nombre: string } | null;
  } | null;
  boulder_marcador: BoulderMarcadorRow[];
}

export function toBoulderListadoDto(row: BoulderListadoJoinRow): BoulderListadoDto | null {
  const foto = row.muro_foto;

  if (!foto?.muro) {
    return null;
  }

  return {
    ...toBoulderDto(row),
    muroId: foto.muro_id,
    muroNombre: foto.muro.nombre,
    fotoOrden: foto.orden,
    path: foto.path,
    thumbPath: foto.thumb_path,
    marcadores: row.boulder_marcador.map(toMarcadorDto),
  };
}

export function toTipoMedicionDto(row: MedicionTipoRow): TipoMedicionDto {
  return {
    codigo: row.codigo,
    nombre: row.nombre,
    formato: row.formato,
    ...(row.unidad === null ? {} : { unidad: row.unidad }),
    ...(row.min_valor === null ? {} : { minValor: row.min_valor }),
    ...(row.max_valor === null ? {} : { maxValor: row.max_valor }),
    permiteMano: row.permite_mano,
    permiteBorde: row.permite_borde,
    permitePesoCorporal: row.permite_peso_corporal,
    criterioResumen: row.criterio_resumen,
    calculaFuerzaRelativa: row.calcula_fuerza_relativa,
    orden: row.orden,
    activo: row.activo,
  };
}

export function toMedicionDto(row: MedicionRow): MedicionDto {
  return {
    id: row.id,
    alumnoId: row.alumno_id,
    fecha: row.fecha,
    tipo: row.tipo,
    ...(row.valor_numerico === null ? {} : { valorNumerico: row.valor_numerico }),
    ...(row.valor_grado === null ? {} : { valorGrado: row.valor_grado }),
    ...(row.valor_texto === null ? {} : { valorTexto: row.valor_texto }),
    ...(row.unidad === null ? {} : { unidad: row.unidad }),
    ...(row.mano === null ? {} : { mano: row.mano }),
    ...(row.borde_mm === null ? {} : { bordeMm: row.borde_mm }),
    ...(row.peso_corporal_kg === null
      ? {}
      : { pesoCorporalKg: row.peso_corporal_kg }),
    ...(row.nota === null ? {} : { nota: row.nota }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
