# DESIGN.md

Dirección visual de la app de Bíceps Mental Escalada. Es obligatorio respetar este archivo en toda pantalla y componente. Si falta algo, preguntá antes de inventar.

## Principios

Estrictamente monocromo, fiel al logo (negro sobre blanco). No existe color de acento: la jerarquía se logra con contraste, peso tipográfico, bordes y espacio en blanco. Minimalista, mobile-first (el profe usa la app desde el celular), áreas táctiles de al menos 44 px. Tema claro y oscuro con selector (claro, oscuro, sistema); se respeta el del sistema por defecto.

## Tokens de color

Se definen una sola vez como variables CSS en `globals.css` (formato de shadcn/ui) y se exponen en Tailwind. Prohibido usar hexadecimales sueltos en componentes.

| Token | Claro | Oscuro |
|---|---|---|
| `--background` | #FFFFFF | #0A0A0A |
| `--surface` | #F4F4F5 | #141414 |
| `--border` | #D4D4D8 | #2A2A2A |
| `--foreground` | #0A0A0A | #FAFAFA |
| `--muted-foreground` | #52525B | #A1A1AA |
| `--primary` | #0A0A0A | #FAFAFA |
| `--primary-foreground` | #FFFFFF | #0A0A0A |
| `--destructive` | #DC2626 | #F87171 |
| `--destructive-foreground` | #FFFFFF | #0A0A0A |

Como no hay color, los estados nunca se distinguen solo por tono: "Al día" es una insignia rellena y "Pendiente" una insignia con borde, siempre con texto. Los errores usan texto + ícono + borde, no solo color.

**Excepción funcional:** `--destructive` es el único color semántico de la app y se usa **exclusivamente** para validación de formularios (borde del campo inválido, mensaje de error y estados del medidor de fortaleza de contraseña). Nunca como color decorativo ni para estados que no sean errores de validación. Es una de las dos únicas excepciones al monocromo y se mantiene documentada acá.

**Excepción funcional (marcadores):** sobre las fotos de muros, los marcadores usan un color fijo por tipo para distinguirse de un vistazo. Es la otra excepción al monocromo y aplica **solo a los marcadores dibujados sobre la foto**, nunca a la interfaz. Los colores son iguales en tema claro y oscuro porque van sobre la imagen, siempre con trazo grueso y contorno oscuro para leerse sobre cualquier foto.

| Token | Valor | Marcador |
|---|---|---|
| `--marcador-salida` | #2563EB | salida (azul) |
| `--marcador-mano` | #EA580C | mano (naranja) |
| `--marcador-pie` | #16A34A | pie (verde) |
| `--marcador-final` | #7C3AED | final (violeta) |
| `--marcador-contorno` | #0A0A0A | contorno de todos los marcadores |
| `--marcador-mano-fill-opacity` | 0.35 | opacidad del relleno de mano (el borde queda opaco) |

## Tipografía

Una sola familia: Inter (autoalojada con Fontsource). Títulos de pantalla 26/700, subtítulos 17/700, métricas grandes 40/700 (por ejemplo, clases restantes), cuerpo 15/400, etiquetas 13/500, texto secundario 12–13 en `--muted-foreground`. La marca se escribe en mayúsculas con espaciado ancho (`letter-spacing` 0.18em para BÍCEPS MENTAL y 0.32em para ESCALADA).

## Forma y espaciado

Radios: 10 px en campos y botones, 14 px en tarjetas, 999 px en chips e insignias. Bordes de 1 px en `--border`; los elementos seleccionados invierten colores (fondo `--primary`). Espaciado en múltiplos de 4. Sin sombras ni degradados decorativos; la elevación se expresa con borde y superficie.

## Componentes clave

Navegación inferior de cuatro ítems con ícono de trazo y etiqueta; el activo va en negrita y color `--foreground`. Botón primario relleno, secundario con borde, ambos de 50 px de alto. Tarjetas con `--surface` y borde. Listas con separadores de 1 px.

**Boulders** es la pestaña principal del profe. El listado usa tarjetas con miniatura de foto, nombre, grado, estado y muro; los filtros van en chips y la paginación es "Mostrar más". La gestión de muros y fotos es una pantalla secundaria, más utilitaria: filas con portada chica y cantidad de boulders, y acciones destructivas siempre acompañadas de un diálogo que dice cuántos boulders se ven afectados.

## Marcadores del editor de boulders

Color fijo por tipo (ver excepción funcional de marcadores) más forma y etiqueta, nunca solo color: salida = elipse con doble anillo; mano = elipse con relleno semitransparente (`--marcador-mano-fill-opacity`) y borde opaco; pie = elipse con borde discontinuo; final = elipse con anillo y flecha hacia arriba. Trazo mínimo de 3 px y contorno oscuro de 7 px para que se lean sobre cualquier foto. La opacidad de la mano se aplica igual en el editor, las miniaturas, el detalle y la leyenda, para que la presa se siga viendo debajo. En el editor y en el detalle se muestra una leyenda con los cuatro tipos.

## Logo

El logo oficial es negro sobre blanco. En tema oscuro se usa invertido (blanco sobre negro) como SVG vectorial; pedir al gimnasio el archivo vectorial o rehacerlo. No se aplica color ni sombra.
