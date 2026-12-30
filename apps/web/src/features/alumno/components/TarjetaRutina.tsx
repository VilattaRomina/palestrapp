import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Esqueleto, Skeleton } from '@/components/Skeleton';
import type { RutinaDetalle, RutinaEjercicio } from '@/services/types';
import { capitalizarInicial, resumenEjercicioAlumno } from '../lib/formato';
import { TarjetaEjercicio } from './TarjetaEjercicio';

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
      <span className="text-body font-medium break-words">{ejercicio.ejercicioNombre}</span>
      <span className="text-caption break-words text-muted-foreground">
        {resumenEjercicioAlumno(ejercicio)}
      </span>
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

  const encabezado = mostrarEncabezado ? (
    <h2 className="text-subtitle">{rutina?.rutina.nombre ?? 'Tu rutina'}</h2>
  ) : null;

  if (limite !== undefined) {
    return (
      <Card>
        <div className="flex flex-col gap-3 p-4">
          {encabezado}

          {error ? (
            <p className="text-body text-muted-foreground">No se pudo cargar la rutina.</p>
          ) : cargando ? (
            <Esqueleto etiqueta="Cargando rutina…" className="gap-3">
              {[0, 1].map((indice) => (
                <div key={indice} className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </Esqueleto>
          ) : !rutina ? (
            <p className="text-body text-muted-foreground">
              Todavía no tenés una rutina asignada.
            </p>
          ) : ejercicios.length === 0 ? (
            <p className="text-body text-muted-foreground">
              La rutina todavía no tiene ejercicios.
            </p>
          ) : (
            <ul className="flex flex-col">
              {visibles.map((ejercicio) => (
                <FilaEjercicio
                  key={ejercicio.id}
                  ejercicio={ejercicio}
                  mostrarNotas={mostrarNotas}
                />
              ))}
            </ul>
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

  return (
    <div className="flex flex-col gap-4">
      {encabezado}

      {error ? (
        <Card className="p-4">
          <p className="text-body text-muted-foreground">No se pudo cargar la rutina.</p>
        </Card>
      ) : cargando ? (
        <Card className="p-4">
          <Esqueleto etiqueta="Cargando rutina…" className="gap-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
            {[0, 1].map((indice) => (
              <div
                key={indice}
                className="flex flex-col gap-3 rounded-card border border-border p-4"
              >
                <Skeleton className="h-5 w-1/2" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[0, 1, 2].map((dato) => (
                    <div key={dato} className="flex flex-col gap-2">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Esqueleto>
        </Card>
      ) : !rutina ? (
        <Card className="p-4">
          <p className="text-body text-muted-foreground">
            Todavía no tenés una rutina asignada.
          </p>
        </Card>
      ) : ejercicios.length === 0 ? (
        <Card className="p-4">
          <p className="text-body text-muted-foreground">
            La rutina todavía no tiene ejercicios.
          </p>
        </Card>
      ) : (
        <>
          <p className="text-caption text-muted-foreground">
            Series: cuántas veces repetís el ejercicio. Descanso: tiempo de pausa entre una
            serie y la siguiente.
          </p>

          {grupos.map((grupo) => {
            const items = ejercicios.filter((ejercicio) => ejercicio.grupoId === grupo.id);

            if (items.length === 0) {
              return null;
            }

            return (
              <section key={grupo.id} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-subtitle break-words">
                    {capitalizarInicial(grupo.titulo)}
                  </h2>
                  {mostrarNotas && grupo.nota ? (
                    <p className="text-caption text-muted-foreground">{grupo.nota}</p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-3">
                  {items.map((ejercicio) => (
                    <TarjetaEjercicio
                      key={ejercicio.id}
                      ejercicio={ejercicio}
                      mostrarNota={mostrarNotas}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
