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

**Excepción funcional:** `--destructive` es el único color semántico de la app y se usa **exclusivamente** para validación de formularios (borde del campo inválido, mensaje de error y estados del medidor de fortaleza de contraseña). Nunca como color decorativo ni para estados que no sean errores de validación. Es la única excepción al monocromo y se mantiene documentada acá.

## Tipografía

Una sola familia: Inter (autoalojada con Fontsource). Títulos de pantalla 26/700, subtítulos 17/700, métricas grandes 40/700 (por ejemplo, clases restantes), cuerpo 15/400, etiquetas 13/500, texto secundario 12–13 en `--muted-foreground`. La marca se escribe en mayúsculas con espaciado ancho (`letter-spacing` 0.18em para BÍCEPS MENTAL y 0.32em para ESCALADA).

## Forma y espaciado

Radios: 10 px en campos y botones, 14 px en tarjetas, 999 px en chips e insignias. Bordes de 1 px en `--border`; los elementos seleccionados invierten colores (fondo `--primary`). Espaciado en múltiplos de 4. Sin sombras ni degradados decorativos; la elevación se expresa con borde y superficie.

## Componentes clave

Navegación inferior de cuatro ítems con ícono de trazo y etiqueta; el activo va en negrita y color `--foreground`. Botón primario relleno, secundario con borde, ambos de 50 px de alto. Tarjetas con `--surface` y borde. Listas con separadores de 1 px.

## Marcadores del editor de boulders

Sin color, se diferencian por forma y trazo, siempre con etiqueta en la barra de herramientas: salida = elipse con doble anillo; mano = elipse rellena semitransparente; pie = elipse con borde discontinuo; final = elipse con anillo y flecha hacia arriba. Trazo mínimo de 2,5 px y contorno oscuro para que se lean sobre cualquier foto.

## Logo

El logo oficial es negro sobre blanco. En tema oscuro se usa invertido (blanco sobre negro) como SVG vectorial; pedir al gimnasio el archivo vectorial o rehacerlo. No se aplica color ni sombra.
