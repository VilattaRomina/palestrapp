import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmacionDialog } from '@/components/ConfirmacionDialog';
import { MenuAcciones } from '@/components/MenuAcciones';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BorradorGrupo } from '../lib/borrador';
import { FilaEjercicioRutina } from './FilaEjercicioRutina';

interface RutinaGrupoCardProps {
  grupo: BorradorGrupo;
  index: number;
  total: number;
  onCambiarTitulo: (value: string) => void;
  onCambiarNota: (value: string) => void;
  onSubir: () => void;
  onBajar: () => void;
  onDuplicar: () => void;
  onEliminar: () => void;
  onAgregarEjercicio: () => void;
  onEditarEjercicio: (itemId: string) => void;
  onSubirEjercicio: (itemId: string) => void;
  onBajarEjercicio: (itemId: string) => void;
  onQuitarEjercicio: (itemId: string) => void;
}

export function RutinaGrupoCard({
  grupo,
  index,
  total,
  onCambiarTitulo,
  onCambiarNota,
  onSubir,
  onBajar,
  onDuplicar,
  onEliminar,
  onAgregarEjercicio,
  onEditarEjercicio,
  onSubirEjercicio,
  onBajarEjercicio,
  onQuitarEjercicio,
}: RutinaGrupoCardProps) {
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const idBase = `grupo-${grupo.id}`;
  const tituloVisible = grupo.titulo.trim() || `Grupo ${index + 1}`;

  return (
    <section className="flex flex-col gap-4 rounded-card border border-border p-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={`${idBase}-titulo`}>Grupo {index + 1}</Label>
          <MenuAcciones
            etiqueta={`Acciones de ${tituloVisible}`}
            opciones={[
              {
                etiqueta: 'Subir grupo',
                icono: ArrowUp,
                onClick: onSubir,
                disabled: index === 0,
              },
              {
                etiqueta: 'Bajar grupo',
                icono: ArrowDown,
                onClick: onBajar,
                disabled: index === total - 1,
              },
              { etiqueta: 'Duplicar grupo', icono: Copy, onClick: onDuplicar },
              {
                etiqueta: 'Eliminar grupo',
                icono: Trash2,
                onClick: () => setConfirmarEliminar(true),
                disabled: total === 1,
              },
            ]}
          />
        </div>
        <Input
          id={`${idBase}-titulo`}
          value={grupo.titulo}
          placeholder="Ej. Calentamiento"
          onChange={(event) => onCambiarTitulo(event.currentTarget.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idBase}-nota`}>Nota del grupo</Label>
        <Textarea
          id={`${idBase}-nota`}
          className="min-h-16"
          placeholder="Opcional. Ej. Antes de escalar."
          value={grupo.nota ?? ''}
          onChange={(event) => onCambiarNota(event.currentTarget.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        {grupo.ejercicios.length === 0 ? (
          <p className="text-body text-muted-foreground">Este grupo todavía no tiene ejercicios.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-card border border-border">
            {grupo.ejercicios.map((item, itemIndex) => (
              <FilaEjercicioRutina
                key={item.id}
                item={item}
                index={itemIndex}
                total={grupo.ejercicios.length}
                onEditar={() => onEditarEjercicio(item.id)}
                onSubir={() => onSubirEjercicio(item.id)}
                onBajar={() => onBajarEjercicio(item.id)}
                onQuitar={() => onQuitarEjercicio(item.id)}
              />
            ))}
          </ul>
        )}

        <Button type="button" variant="outline" className="w-full" onClick={onAgregarEjercicio}>
          <Plus className="size-4" aria-hidden="true" />
          Agregar ejercicio
        </Button>
      </div>

      <ConfirmacionDialog
        open={confirmarEliminar}
        onOpenChange={setConfirmarEliminar}
        titulo={`Eliminar «${tituloVisible}»`}
        descripcion={
          grupo.ejercicios.length === 0
            ? 'Se eliminará el grupo vacío.'
            : `Se eliminarán el grupo y sus ${grupo.ejercicios.length} ${
                grupo.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'
              }.`
        }
        textoConfirmar="Eliminar grupo"
        confirmar={() => {
          setConfirmarEliminar(false);
          onEliminar();
        }}
      />
    </section>
  );
}
