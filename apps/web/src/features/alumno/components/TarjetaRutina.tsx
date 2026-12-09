import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import type { RutinaDetalle, RutinaEjercicio } from '@/services/types';
import { resumenEjercicioAlumno } from '../lib/formato';

interface TarjetaRutinaProps {
  rutina: RutinaDetalle | null;
  cargando?: boolean;
  error?: boolean;
  limite?: number;
  mostrarEncabezado?: boolean;
  mostrarNotas?: boolean;
}

function FilaEjercicio({
  ejercicio,
  mostrarNotas,
}: {
  ejercicio: RutinaEjercicio;
  mostrarNotas: boolean;
}) {
  return (
    <li className="flex flex-col gap-1 border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0 text-body font-medium">{ejercicio.ejercicioNombre}</span>
        <span className="shrink-0 text-body text-muted-foreground">
          {resumenEjercicioAlumno(ejercicio)}
        </span>
      </div>
      {mostrarNotas && ejercicio.notas ? (
        <p className="text-caption text-muted-foreground">{ejercicio.notas}</p>
      ) : null}
    </li>
  );
}

export function TarjetaRutina({
  rutina,
  cargando = false,
  error = false,
  limite,
  mostrarEncabezado = true,
  mostrarNotas = false,
}: TarjetaRutinaProps) {
  const ejercicios = rutina?.ejercicios ?? [];
  const grupos = rutina?.grupos ?? [];
  const visibles = limite === undefined ? ejercicios : ejercicios.slice(0, limite);
  const hayMas = limite !== undefined && ejercicios.length > limite;

  return (
    <Card>
      <div className="flex flex-col gap-3 p-4">
        {mostrarEncabezado ? (
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-subtitle">{rutina?.rutina.nombre ?? 'Tu rutina'}</h2>
            <span className="text-caption text-muted-foreground">Actualizada por tu profe</span>
          </div>
        ) : null}

        {error ? (
          <p className="text-body text-muted-foreground">No se pudo cargar la rutina.</p>
        ) : cargando ? (
          <p className="text-body text-muted-foreground">Cargando rutina…</p>
        ) : !rutina ? (
          <p className="text-body text-muted-foreground">
            Todavía no tenés una rutina asignada.
          </p>
        ) : ejercicios.length === 0 ? (
          <p className="text-body text-muted-foreground">La rutina todavía no tiene ejercicios.</p>
        ) : limite !== undefined ? (
          <ul className="flex flex-col">
            {visibles.map((ejercicio) => (
              <FilaEjercicio
                key={ejercicio.id}
                ejercicio={ejercicio}
                mostrarNotas={mostrarNotas}
              />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-4">
            {grupos.map((grupo) => {
              const items = ejercicios.filter((ejercicio) => ejercicio.grupoId === grupo.id);

              if (items.length === 0) {
                return null;
              }

              return (
                <section key={grupo.id} className="flex flex-col gap-2">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-label">{grupo.titulo}</h3>
                    {mostrarNotas && grupo.nota ? (
                      <p className="text-caption text-muted-foreground">{grupo.nota}</p>
                    ) : null}
                  </div>
                  <ul className="flex flex-col">
                    {items.map((ejercicio) => (
                      <FilaEjercicio
                        key={ejercicio.id}
                        ejercicio={ejercicio}
                        mostrarNotas={mostrarNotas}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}

        {hayMas ? (
          <Link
            to="/rutina"
            className="w-fit text-label underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
          >
            Ver rutina completa
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
