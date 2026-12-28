# DESIGN.md

Dirección visual de la app de Bíceps Mental Escalada. Es obligatorio respetar este archivo en toda pantalla y componente. Si falta algo, preguntá antes de inventar.

## Principios

Estrictamente monocromo, fiel al logo (negro sobre blanco), con las excepciones funcionales documentadas abajo (validación, marcadores y gráfico de fuerza-peso). No existe color de acento: la jerarquía se logra con contraste, peso tipográfico, bordes y espacio en blanco. Minimalista, mobile-first (el profe usa la app desde el celular), áreas táctiles de al menos 44 px. Tema claro y oscuro con selector (claro, oscuro, sistema); se respeta el del sistema por defecto.

## Tokens de color

Se definen una sola vez como variables CSS en `apps/web/src/index.css` (formato de shadcn/ui) y se exponen en Tailwind. Prohibido usar hexadecimales sueltos en componentes.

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

Como no hay color, los estados nunca se distinguen solo por tono: "Al día" es un punto relleno en `--foreground` con la etiqueta en `--foreground`, y "Pendiente" / "Sin pago" son círculos con borde y la etiqueta en `--muted-foreground`, siempre con texto y sin pastilla de fondo. Los errores usan texto + ícono + borde, no solo color.

Mientras carga una pantalla o sección no se muestra el texto "Cargando…": se muestra un ícono propio de trazo en `--muted-foreground`, una montaña picuda de dos picos sin base (con un pico más bajo que el otro), siempre centrada horizontalmente, que se dibuja de punta a punta en un ciclo suave (desactivado con `prefers-reduced-motion`) y el texto "Cargando…" solo para lectores de pantalla (`role="status"`).

**Excepción funcional:** `--destructive` es el único color semántico de la app y se usa **exclusivamente** para validación de formularios (borde del campo inválido, mensaje de error y estados del medidor de fortaleza de contraseña). Nunca como color decorativo ni para estados que no sean errores de validación. Es una de las excepciones al monocromo y se mantiene documentada acá.

**Excepción funcional (marcadores):** sobre las fotos de muros, los marcadores usan un color fijo por tipo para distinguirse de un vistazo. Aplica **solo a los marcadores dibujados sobre la foto**, nunca a la interfaz. Los colores son iguales en tema claro y oscuro porque van sobre la imagen, siempre con relleno semitransparente, trazo de color y halo oscuro para leerse sobre cualquier foto sin tapar la presa.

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

**Excepción funcional (gráfico de fuerza-peso):** la gráfica de evolución usa un color fijo por mano para distinguir las dos series dentro del mismo SVG. Aplica **solo al trazo y los puntos de las series** del gráfico de la ficha técnica, nunca al resto de la interfaz ni a la ficha. Las series además se diferencian sin color: mano derecha con línea continua y punto circular, mano izquierda con línea discontinua y punto cuadrado; la leyenda combina color, trazo y forma. Los colores se adaptan al tema para mantener contraste.

| Token | Claro | Oscuro | Serie |
|---|---|---|---|
| `--grafico-fuerza-derecha` | #2563EB | #60A5FA | mano derecha (azul) |
| `--grafico-fuerza-izquierda` | #EA580C | #FB923C | mano izquierda (naranja) |

## Tipografía

Una sola familia: Inter (autoalojada con Fontsource). Títulos de pantalla 22/700, subtítulos 17/700, métricas grandes 40/700 (por ejemplo, clases restantes), cuerpo 15/400, etiquetas 13/500, texto secundario 12–13 en `--muted-foreground`. La marca se escribe en mayúsculas con espaciado ancho (`letter-spacing` 0.18em para BÍCEPS MENTAL y 0.32em para ESCALADA).

## Forma y espaciado

Radios: 10 px en campos y botones, 14 px en tarjetas, 6 px en chips e insignias; las pastillas (switch, barras de progreso y tiradores de paneles) son completamente redondas. Bordes de 1 px en `--border`; los elementos seleccionados se marcan con borde `--foreground` y fondo `--surface` o invirtiendo colores (fondo `--primary`). Espaciado en múltiplos de 4. Sin sombras ni degradados decorativos; la elevación se expresa con borde y superficie.

## Componentes clave

Navegación inferior de cuatro ítems con ícono de trazo y etiqueta; el activo va en negrita y color `--foreground`. En el alumno las pestañas son Inicio, Rutina, Boulders y Perfil; en el profe, Alumnos, Rutinas, Boulders y Más. Botón primario relleno, secundario con borde, ambos de 50 px de alto. Tarjetas con `--surface` y borde. Listas con separadores de 1 px. Las pantallas y los controles flotantes respetan las áreas seguras del dispositivo (notch, barra de estado, gestos y bordes redondeados de Android e iPad); si las acciones del encabezado no entran junto al título, pasan debajo sin superponerlo.

**Boulders** es la pestaña principal del profe. El listado usa tarjetas con miniatura de foto, nombre, grado, estado y muro; los filtros se combinan por muro (selector), grado (chips) y estado (menú de tres puntos junto a los grados) y la paginación es "Mostrar más". Los botones del listado son secundarios con borde (sin relleno negro), los grados y estados van como insignias con borde o fondo `--surface` y los filtros activos se marcan con borde `--foreground` y fondo `--surface`. La gestión de muros y fotos es una pantalla secundaria, más utilitaria: filas con portada chica y cantidad de boulders, y acciones destructivas siempre acompañadas de un diálogo que dice cuántos boulders se ven afectados. El detalle del alumno organiza su contenido en pestañas: Resumen, Rutinas, Ficha técnica y Datos. El encabezado del detalle muestra solo el nombre del alumno; email, plan y estado de pago viven en las pestañas. El listado de rutinas no muestra el total en el encabezado y el estado Activa/Inactiva es un indicador de punto y texto, no una insignia con forma de botón.

**Boulders (alumno)** es la pestaña de consulta. El listado usa tarjetas de una fila con el nombre y el grado como chip relleno (el mismo chip que usa el profe), sin miniatura, nombre de muro ni galería. Los filtros van en chips por grado, el orden es más recientes primero y la carga es incremental con "Mostrar más"; el estado vacío dice "Todavía no hay boulders disponibles". El detalle es de solo lectura e inmersivo a pantalla completa: la vista ocupa todo el viewport con fondo `--background` y la foto se ve completa sin recortes (`contain`), centrada, con sus marcadores, nombre y grado flotantes arriba, leyenda flotante abajo y zoom lateral, sin acciones de edición, ocultar ni eliminar.

**Rutinas (profe)** usa tarjetas de grupo con título y nota editables y un menú de tres puntos para subir, bajar, duplicar y eliminar. Los ejercicios van como filas compactas con nombre, resumen en `text-caption` y badge `Libre` si corresponde; tocarlas abre un panel inferior de edición y el menú de la fila permite editar, subir, bajar o quitar. El botón `Agregar ejercicio` abre un panel inferior con pestañas Biblioteca y Libre; en Biblioteca se busca por nombre y se agrupa por categoría, y en Libre se cargan nombre, categoría, medida y el interruptor de guardar en la biblioteca. Los paneles inferiores usan el mismo lenguaje que los del editor de boulders: pastilla flotante con borde, encabezado con título y cerrar, y desplazamiento interno.

**Rutinas (alumno)** usa una tarjeta independiente por ejercicio: nombre como subtítulo y tres datos etiquetados (Series; Repeticiones o Tiempo por serie; Descanso entre series) en una grilla que pasa de una a tres columnas. Las etiquetas van en `text-label` y `--muted-foreground`; los valores en `text-body`, siempre con `break-words` y sin truncar. La nota del profe va debajo en `text-caption` y `--muted-foreground`. El título de cada grupo se muestra con la primera letra en mayúscula solo en pantalla, sin cambiar el valor guardado, y su nota aparece debajo. Al inicio de la rutina va una línea de ayuda en `--muted-foreground`. En el armado, el descanso y la duración de los ejercicios por tiempo se cargan como texto libre en inputs de texto, sin atajos ni validación de formato: el texto se guarda y se muestra tal cual. El descanso es opcional y se acompaña con una ayuda breve (`Opcional. Escribilo como quieras.`); la duración es obligatoria cuando la métrica es duración y su error se valida con el esquema (`La duración es obligatoria`).

**Ficha técnica** reutiliza los mismos tokens y componentes en el detalle del alumno (profe, editable) y en Perfil (alumno, solo lectura). El encabezado es un subtítulo con una línea de ayuda en `--muted-foreground`; en la vista del profe, "Agregar registro" es un botón secundario con ícono `+` alineado a la derecha y desaparece mientras el formulario está abierto.

El **último registro** va en una tarjeta `--surface` con borde de 1 px: etiqueta "Último registro" en `text-label` y `--muted-foreground`, fecha en `text-subtitle`, y los seis valores en una grilla de una columna en mobile y dos desde `sm`, sin cálculos ni colores por valor. Cada valor muestra su etiqueta en `text-caption` y `--muted-foreground` y el valor tal cual se cargó en `text-body font-medium`; los valores largos usan `break-words` sin truncar. Si el registro no tiene valores cargados muestra "Sin valores cargados en este registro.".

La **evolución** es un único gráfico de líneas con ambos ejes dentro de una tarjeta: eje horizontal de fechas y eje vertical de relación fuerza-peso en porcentaje. Usa la excepción de color del gráfico: mano derecha en `--grafico-fuerza-derecha` con línea continua y punto circular; mano izquierda en `--grafico-fuerza-izquierda` con línea discontinua y punto cuadrado. Arriba va la leyenda con una muestra SVG de trazo, forma y color por serie más su nombre. Las líneas de referencia y ejes usan `--border`; las etiquetas de valores y fechas, `--muted-foreground`. Cada punto tiene un área táctil invisible y se puede activar con teclado; al seleccionarlo se agranda y debajo del SVG aparece mano, fecha y valor. Sin selección se muestra la ayuda "Tocá un punto para ver la fecha y el valor.". Con menos de dos registros se muestra "Necesitás al menos dos registros para ver la evolución."; si no hay relaciones cargadas, "Todavía no hay relaciones fuerza-peso cargadas.". El SVG tiene texto alternativo descriptivo y las etiquetas no se recortan.

El **historial** se pliega en un acordeón: el encabezado es un botón de alto mínimo táctil con borde y fondo `--surface`, título en `text-label` y chevron que rota al abrir; empieza cerrado y despliega la lista al tocarlo. La lista es una tarjeta `--surface` con separadores de 1 px, ordenada por fecha descendente. Cada fila muestra la fecha en `text-label` y `--muted-foreground`, los valores cargados en una grilla de dos columnas con etiqueta en `text-caption` y `--muted-foreground` y valor en `text-body font-medium`, y "Sin valores cargados." si no hay ninguno. En la vista del profe las acciones "Editar" y "Eliminar" son botones secundarios chicos a la derecha que envuelven si no entran; la eliminación usa el diálogo de confirmación del sistema indicando la fecha del registro. En la vista del alumno no se muestran acciones de escritura ni el botón de agregar. El estado vacío de la ficha es una línea en `text-body` y `--muted-foreground` ("Todavía no hay mediciones registradas.").

El **formulario de medición** es una tarjeta con borde que aparece debajo del encabezado: fecha y seis campos numéricos opcionales (peso, fuerza máxima derecha e izquierda, relación fuerza-peso derecha e izquierda y simetría), todos `Input` de texto con `inputMode="decimal"` para aceptar coma o punto. Una ayuda indica que todos los campos salvo la fecha son opcionales y que se acepta coma o punto. Los errores de validación usan el tratamiento monocromo más `--destructive` reservado a validación. "Guardar" es el botón primario y "Cancelar" el secundario; mientras guarda se muestra "Guardando…" y se deshabilita. Los avisos de error de la API se muestran en un banner con borde, ícono y texto, nunca solo color.

## Marcadores del editor de boulders

Color fijo por tipo (ver excepción funcional de marcadores) más forma y etiqueta, nunca solo color: salida = cuadrado; mano = elipse; pie = elipse con borde discontinuo; top = elipse con banderín. Las tomas de Mano con número de secuencia lo muestran centrado dentro de la elipse, en el color del tipo con el mismo halo oscuro para leerse sobre cualquier foto. Todos comparten el mismo criterio: relleno del color del tipo con `--marcador-opacidad-relleno`, trazo de `--marcador-grosor-trazo` y halo oscuro semitransparente de `--marcador-grosor-halo` para separarse de la foto. Los banderines y símbolos se mantienen visibles con el mismo trazo y halo. Las formas y los colores no cambian entre editor, detalle, miniaturas y leyenda: el mismo componente de dibujo se usa en todos lados y la leyenda no duplica estilos.

El editor de boulders es inmersivo y ocupa toda la pantalla del teléfono: la foto cubre el viewport con `object-fit: cover` (recorta lo que sobra en vez de dejar franjas) y los controles flotan encima. Arriba hay botones `Cancelar` y `Guardar` con fondo sólido; abajo, un control de `Detalles` y el botón de ojo para ver la foto sin marcadores mientras se mantiene presionado. El zoom `+`/`−`/restablecer va en una columna discreta sobre el borde derecho, con porcentaje visible y botones táctiles de al menos 44 px. El control es una pastilla flotante sin fondo ni desenfoque, solo con borde muy sutil, íconos chicos y botones sin fondo ni borde. En mobile se admite pinch para zoom; como la imagen ya cubre el viewport, se puede arrastrar para recorrer el recorte aun en escala 1 y, con zoom, el paneo sigue disponible.

No hay barra de herramientas de tipos ni modo agregar. Al tocar un espacio vacío de la foto se coloca un marcador provisional con el color de texto del tema y se abre un panel inferior flotante tipo tooltip con las cuatro opciones: Salida, Mano, Pie y Top. Elegir un tipo confirma el marcador, que toma su color y forma, y cierra el panel; cerrarlo sin elegir lo descarta. Tocar un marcador existente lo selecciona y abre el mismo panel con su tipo activo, para cambiarlo o eliminarlo. El marcador seleccionado muestra tiradores de redimensión y se puede arrastrar o redimensionar; solo el seleccionado se elimina. El botón de ojo oculta marcadores y tiradores mientras se mantiene presionado, sin borrar ni guardar cambios. Cada marcador tiene una zona táctil invisible de al menos 44 px por encima de la foto. El editor está fijo a pantalla completa con el lienzo en `touch-action: none`, así que el arrastre, la redimensión, el zoom y el paneo nunca desplazan la página. El panel `Detalles` contiene nombre, grado, vencimiento y cambiar foto, y se abre como panel inferior flotante. El panel de tipo de marcador incluye el campo opcional `Número de secuencia` (input numérico con etiqueta y ayuda breve) cuando se está colocando una toma nueva o editando una de Mano; se ubica junto a las opciones de tipo, antes de la grilla de Salida, Mano, Pie y Top. Los tiradores de redimensión son chicos y semitransparentes para no tapar la presa. La leyenda con los cuatro tipos se muestra en la vista del alumno; en el editor los tipos se presentan en el panel al marcar. El número de secuencia de las tomas de Mano se dibuja en el editor, el detalle del profe y la vista del alumno, nunca en las miniaturas del listado. En el detalle del boulder del profe, la foto se muestra más grande y el zoom es de solo lectura: pinch, paneo con la foto ampliada y los mismos controles debajo de la foto, sin editar marcadores. El detalle del boulder del alumno es inmersivo a pantalla completa: la vista ocupa todo el viewport con fondo `--background` y la foto se ve completa sin recortes (`contain`), centrada, con nombre, grado y volver flotantes arriba, la leyenda flotante abajo y los controles de zoom en una columna lateral semitransparente; permite pinch, paneo al ampliar y reset, sin editar marcadores.

## Logo

El logo oficial es negro sobre blanco. En tema oscuro se usa invertido (blanco sobre negro) como SVG vectorial; pedir al gimnasio el archivo vectorial o rehacerlo. No se aplica color ni sombra.
