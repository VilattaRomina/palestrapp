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

**Excepción funcional (marcadores):** sobre las fotos de muros, los marcadores usan un color fijo por tipo para distinguirse de un vistazo. Es la otra excepción al monocromo y aplica **solo a los marcadores dibujados sobre la foto**, nunca a la interfaz. Los colores son iguales en tema claro y oscuro porque van sobre la imagen, siempre con relleno semitransparente, trazo de color y halo oscuro para leerse sobre cualquier foto sin tapar la presa.

| Token | Valor | Marcador |
|---|---|---|
| `--marcador-salida` | #2563EB | salida (azul) |
| `--marcador-mano` | #EA580C | mano (naranja) |
| `--marcador-pie` | #16A34A | pie (verde) |
| `--marcador-top` | #7C3AED | top (violeta) |
| `--marcador-contorno` | #0A0A0A | contorno y halo oscuro de todos los marcadores |
| `--marcador-grosor-trazo` | 2 px | trazo de color de todos los marcadores |
| `--marcador-grosor-halo` | 4 px | halo exterior que separa el marcador de la foto |
| `--marcador-opacidad-halo` | 0.35 | opacidad del halo exterior |
| `--marcador-opacidad-relleno` | 0.2 | relleno semitransparente de todos los marcadores |
| `--marcador-tirador-tamano` | 8 px | tamaño de los tiradores de redimensión |
| `--marcador-tirador-opacidad` | 0.55 | opacidad de tiradores y borde de selección |

## Tipografía

Una sola familia: Inter (autoalojada con Fontsource). Títulos de pantalla 26/700, subtítulos 17/700, métricas grandes 40/700 (por ejemplo, clases restantes), cuerpo 15/400, etiquetas 13/500, texto secundario 12–13 en `--muted-foreground`. La marca se escribe en mayúsculas con espaciado ancho (`letter-spacing` 0.18em para BÍCEPS MENTAL y 0.32em para ESCALADA).

## Forma y espaciado

Radios: 10 px en campos y botones, 14 px en tarjetas, 999 px en chips e insignias. Bordes de 1 px en `--border`; los elementos seleccionados invierten colores (fondo `--primary`). Espaciado en múltiplos de 4. Sin sombras ni degradados decorativos; la elevación se expresa con borde y superficie.

## Componentes clave

Navegación inferior de cuatro ítems con ícono de trazo y etiqueta; el activo va en negrita y color `--foreground`. En el alumno las pestañas son Inicio, Rutina, Boulders y Perfil; en el profe, Alumnos, Rutinas, Boulders y Más. Botón primario relleno, secundario con borde, ambos de 50 px de alto. Tarjetas con `--surface` y borde. Listas con separadores de 1 px.

**Boulders** es la pestaña principal del profe. El listado usa tarjetas con miniatura de foto, nombre, grado, estado y muro; los filtros van en chips y la paginación es "Mostrar más". La gestión de muros y fotos es una pantalla secundaria, más utilitaria: filas con portada chica y cantidad de boulders, y acciones destructivas siempre acompañadas de un diálogo que dice cuántos boulders se ven afectados.

**Boulders (alumno)** es la pestaña de consulta. El listado usa tarjetas de una fila con el nombre y el grado como chip relleno (el mismo chip que usa el profe), sin miniatura, nombre de muro ni galería. Los filtros van en chips por grado, el orden es más recientes primero y la carga es incremental con "Mostrar más"; el estado vacío dice "Todavía no hay boulders disponibles". El detalle es de solo lectura e inmersivo a pantalla completa: foto completa al 100% con marcadores, nombre y grado flotantes arriba, leyenda flotante abajo y zoom lateral, sin acciones de edición, ocultar ni eliminar.

**Rutinas (alumno)** usa una tarjeta independiente por ejercicio: nombre como subtítulo y tres datos etiquetados (Series; Repeticiones o Tiempo por serie; Descanso entre series) en una grilla que pasa de una a tres columnas. Las etiquetas van en `text-label` y `--muted-foreground`; los valores en `text-body`, siempre con `break-words` y sin truncar. La nota del profe va debajo en `text-caption` y `--muted-foreground`. El título de cada grupo se muestra con la primera letra en mayúscula solo en pantalla, sin cambiar el valor guardado, y su nota aparece debajo. Al inicio de la rutina va una línea de ayuda en `--muted-foreground`. En el armado, el descanso y la duración de los ejercicios por tiempo se cargan como texto libre en inputs de texto, sin atajos ni validación de formato: el texto se guarda y se muestra tal cual. El descanso es opcional y se acompaña con una ayuda breve (`Opcional. Escribilo como quieras.`); la duración es obligatoria cuando la métrica es duración y su error se valida con el esquema (`La duración es obligatoria`).

**Ficha técnica** reutiliza los mismos tokens y componentes en el detalle del alumno (profe, editable) y en Perfil (alumno, solo lectura). El encabezado es un subtítulo con una línea de ayuda en `--muted-foreground`; en la vista del profe, "Agregar medición" es un botón secundario con ícono `+` alineado a la derecha. El resumen usa una grilla de tarjetas `--surface` con borde de 1 px y radio de tarjeta: una columna en mobile y dos desde `sm`. Cada tarjeta muestra el nombre del tipo en `text-label` y `--muted-foreground`, el último valor en `text-subtitle` y su fecha en `text-caption` y `--muted-foreground`; "Mejor marca" y "Fuerza relativa" van debajo, separados por un borde superior de 1 px, con la etiqueta en `text-caption` y el valor en `text-body font-medium`. No hay color por tipo de medición: la jerarquía se logra con tipografía, borde y separación. Los valores largos y las notas usan `break-words` sin truncar.

La **evolución** tiene un selector de chips por tipo arriba del gráfico; el chip activo invierte colores (`bg-primary text-primary-foreground`) y los demás usan borde y `--surface`, con área táctil completa. El gráfico va dentro de una tarjeta y es un SVG monocromo con líneas de referencia en `--border`, trazo y puntos en `--foreground` y etiquetas de eje y fechas en `--muted-foreground`; no usa colores de la excepción de marcadores. El SVG tiene texto alternativo descriptivo y las etiquetas de eje no se recortan.

El **historial** agrupa por fecha con un título en `text-label` y `--muted-foreground` (`Lun 21/12/2026`) y una lista en tarjeta `--surface` con separadores de 1 px. Cada fila muestra el tipo en `text-caption` y `--muted-foreground`, el valor en `text-body font-medium`, los detalles y la nota en `text-caption` y `--muted-foreground`, y la fuerza relativa con su etiqueta en `--muted-foreground` y el valor en `text-label` y `--foreground`. En la vista del profe las acciones "Editar" y "Eliminar" son botones secundarios chicos que envuelven si no entran; la eliminación usa el diálogo de confirmación del sistema indicando tipo y fecha. En la vista del alumno no se muestran acciones de escritura ni el botón de agregar. El estado vacío es una línea en `text-body` y `--muted-foreground` ("Todavía no hay mediciones registradas.").

El **formulario de medición** es una tarjeta con borde que aparece debajo del encabezado: fecha, tipo y luego los campos dinámicos del tipo elegido (valor numérico con unidad, grado, texto, mano, borde, peso corporal y nota), con los mismos `Campo`, `Input`, `Select` y `Textarea` del resto de la app. Los opcionales se rotulan "(opcional)" y los errores de validación usan el tratamiento monocromo más `--destructive` reservado a validación. "Guardar" es el botón primario y "Cancelar" el secundario; mientras guarda se muestra "Guardando…" y se deshabilita. Los avisos de error de la API se muestran en un banner con borde, ícono y texto, nunca solo color.

## Marcadores del editor de boulders

Color fijo por tipo (ver excepción funcional de marcadores) más forma y etiqueta, nunca solo color: salida = cuadrado; mano = elipse; pie = elipse con borde discontinuo; top = elipse con banderín. Todos comparten el mismo criterio: relleno del color del tipo con `--marcador-opacidad-relleno`, trazo de `--marcador-grosor-trazo` y halo oscuro semitransparente de `--marcador-grosor-halo` para separarse de la foto. Los banderines y símbolos se mantienen visibles con el mismo trazo y halo. Las formas y los colores no cambian entre editor, detalle, miniaturas y leyenda: el mismo componente de dibujo se usa en todos lados y la leyenda no duplica estilos.

El editor de boulders es inmersivo y ocupa toda la pantalla del teléfono: la foto cubre el viewport con `object-fit: cover` (recorta lo que sobra en vez de dejar franjas) y los controles flotan encima. Arriba hay botones `Cancelar` y `Guardar` con fondo sólido; abajo, un control de `Detalles` y el botón de ojo para ver la foto sin marcadores mientras se mantiene presionado. El zoom `+`/`−`/restablecer va en una columna discreta sobre el borde derecho, con porcentaje visible y botones táctiles de al menos 44 px. En mobile se admite pinch para zoom; como la imagen ya cubre el viewport, se puede arrastrar para recorrer el recorte aun en escala 1 y, con zoom, el paneo sigue disponible.

No hay barra de herramientas de tipos ni modo agregar. Al tocar un espacio vacío de la foto se coloca un marcador provisional con el color de texto del tema y se abre un panel inferior flotante tipo tooltip con las cuatro opciones: Salida, Mano, Pie y Top. Elegir un tipo confirma el marcador, que toma su color y forma, y cierra el panel; cerrarlo sin elegir lo descarta. Tocar un marcador existente lo selecciona y abre el mismo panel con su tipo activo, para cambiarlo o eliminarlo. El marcador seleccionado muestra tiradores de redimensión y se puede arrastrar o redimensionar; solo el seleccionado se elimina. El botón de ojo oculta marcadores y tiradores mientras se mantiene presionado, sin borrar ni guardar cambios. Cada marcador tiene una zona táctil invisible de al menos 44 px por encima de la foto. El editor está fijo a pantalla completa con el lienzo en `touch-action: none`, así que el arrastre, la redimensión, el zoom y el paneo nunca desplazan la página. El panel `Detalles` contiene nombre, grado, vencimiento y cambiar foto, y se abre como panel inferior flotante. Los tiradores de redimensión son chicos y semitransparentes para no tapar la presa. La leyenda con los cuatro tipos se muestra en la vista del alumno; en el editor los tipos se presentan en el panel al marcar. En el detalle del boulder del profe, la foto se muestra más grande y el zoom es de solo lectura: pinch, paneo con la foto ampliada y los mismos controles debajo de la foto, sin editar marcadores. El detalle del boulder del alumno es inmersivo a pantalla completa: la foto se ve completa al 100%, con nombre, grado y volver flotantes arriba, la leyenda flotante abajo y los controles de zoom en una columna lateral; también permite pinch, paneo con la foto ampliada y reset, sin editar marcadores.

## Logo

El logo oficial es negro sobre blanco. En tema oscuro se usa invertido (blanco sobre negro) como SVG vectorial; pedir al gimnasio el archivo vectorial o rehacerlo. No se aplica color ni sombra.
