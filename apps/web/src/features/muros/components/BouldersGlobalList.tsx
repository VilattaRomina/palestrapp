import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Grado } from '@pale/shared';
import { Button } from '@/components/ui/button';
import { EsqueletoTarjetas } from '@/components/Skeleton';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { hoyIso } from '@/lib/fecha';
import { useBouldersListado } from '../hooks/useBoulders';
import {
  filtrarBouldersListado,
  gradosDisponibles,
  murosDisponibles,
  type EstadoBoulder,
} from '../lib/boulders';
import { mensajeError } from '../lib/errores';
import { BoulderCard } from './BoulderCard';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { FiltroEstado } from './FiltroEstado';
import { FiltroGrado } from './FiltroGrado';

const POR_PAGINA = 12;

interface BouldersGlobalListProps {
  onNuevoBoulder: () => void;
}

export function BouldersGlobalList({ onNuevoBoulder }: BouldersGlobalListProps) {
  const listadoQuery = useBouldersListado();
  const [muroId, setMuroId] = useState('todos');
  const [grado, setGrado] = useState<Grado | 'todos'>('todos');
  const [estado, setEstado] = useState<EstadoBoulder>('todos');
  const [cantidad, setCantidad] = useState(POR_PAGINA);
  const hoy = hoyIso();

  const boulders = useMemo(() => listadoQuery.data ?? [], [listadoQuery.data]);
  const muros = useMemo(() => murosDisponibles(boulders), [boulders]);
  const grados = useMemo(() => gradosDisponibles(boulders), [boulders]);

  const filtrados = useMemo(
    () => filtrarBouldersListado(boulders, { muroId, grado, estado }, hoy),
    [boulders, muroId, grado, estado, hoy],
  );

  useEffect(() => {
    setCantidad(POR_PAGINA);
  }, [muroId, grado, estado]);

  useEffect(() => {
    if (muroId !== 'todos' && !muros.some((muro) => muro.id === muroId)) {
      setMuroId('todos');
    }
  }, [muroId, muros]);

  useEffect(() => {
    if (grado !== 'todos' && !grados.includes(grado)) {
      setGrado('todos');
    }
  }, [grado, grados]);

  function verTodos() {
    setMuroId('todos');
    setGrado('todos');
    setEstado('todos');
  }

  if (listadoQuery.isPending) {
    return <EsqueletoTarjetas conMiniatura etiqueta="Cargando boulders…" />;
  }

  if (listadoQuery.isError) {
    return <ErrorBanner message={mensajeError(listadoQuery.error)} />;
  }

  if (boulders.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay boulders"
        description="Marcá boulders en las fotos de tus muros para verlos acá."
        action={
          <Button variant="outline" onClick={onNuevoBoulder}>
            <Plus className="size-4" aria-hidden="true" />
            Nuevo boulder
          </Button>
        }
      />
    );
  }

  const visibles = filtrados.slice(0, cantidad);

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="filtro-muro">Muro</Label>
          <Select
            id="filtro-muro"
            value={muroId}
            onChange={(event) => setMuroId(event.target.value)}
          >
            <option value="todos">Todos los muros</option>
            {muros.map((muro) => (
              <option key={muro.id} value={muro.id}>
                {muro.nombre}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <FiltroGrado grados={grados} seleccionado={grado} onChange={setGrado} />
          </div>
          <FiltroEstado seleccionado={estado} onChange={setEstado} />
        </div>
      </div>

      {filtrados.length === 0 ? (
        <EmptyState
          title="No hay boulders con esos filtros"
          description="Probá con otro muro, grado o estado."
          action={
            <Button variant="outline" onClick={verTodos}>
              Ver todos
            </Button>
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {visibles.map((boulder) => (
              <li key={boulder.id}>
                <BoulderCard
                  boulder={boulder}
                  thumbUrl={boulder.thumbUrl}
                  fotoOrden={boulder.fotoOrden}
                  muroNombre={boulder.muroNombre}
                  hoy={hoy}
                  diferido
                />
              </li>
            ))}
          </ul>

          {filtrados.length > cantidad ? (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setCantidad((actual) => actual + POR_PAGINA)}
            >
              Mostrar más
            </Button>
          ) : null}
        </>
      )}
    </>
  );
}
