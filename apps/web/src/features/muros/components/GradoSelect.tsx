import { GRADOS, esGradoValido, type Grado } from '@pale/shared';
import { Select } from '@/components/ui/select';

interface GradoSelectProps {
  id?: string | undefined;
  value: Grado;
  onChange: (grado: Grado) => void;
}

export function GradoSelect({ id, value, onChange }: GradoSelectProps) {
  return (
    <Select
      id={id}
      value={value}
      onChange={(event) => {
        const grado = event.target.value;

        if (esGradoValido(grado)) {
          onChange(grado);
        }
      }}
    >
      {GRADOS.map((grado) => (
        <option key={grado} value={grado}>
          {grado}
        </option>
      ))}
    </Select>
  );
}
