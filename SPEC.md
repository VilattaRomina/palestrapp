# SPEC — App de la palestra (PWA)

> Versión 0.1. Este documento es la fuente de verdad del producto. Si el código y el spec se contradicen, se actualiza el spec primero. Las decisiones pendientes están al final y no se asumen: se preguntan.

## 1. Producto

PWA para la comunidad de una palestra de boulder. Tiene dos roles: **profe** (admin, único) y **alumno** (solo lectura sobre lo suyo). El profe gestiona alumnos, pagos, asistencia, planes/rutinas y los boulders de cada muro. El alumno consulta su estado y lo que el profe le cargó.

Objetivos: uso real por la comunidad, costo cero de infraestructura al inicio, y que el código sirva como pieza de portfolio full-stack.

Fuera de alcance (v1): app nativa, pasarela de pagos, chat, red social, ranking, notificaciones push, modo offline completo.

## 2. Vocabulario

pale = gimnasio de escalada · muro = sector con foto · boulder/bulder = problema de escalada · toma = agarre · salida / mano / pie / final = tipos de marcador · rutina = plan de entrenamiento del alumno · grado = dificultad en escala francesa.

## 3. Stack

Frontend: React + TypeScript + Vite, `vite-plugin-pwa`, Tailwind + shadcn/ui, react-konva para el editor de marcadores, React Router, TanStack Query para datos remotos, React Hook Form + Zod para formularios.
Datos/Auth/Storage: Supabase (Postgres, Auth, Storage).
Backend propio: Hono + TypeScript sobre Cloudflare Workers, en `apps/api` del mismo monorepo. **Fase 2**, iniciada con los prereqs mínimos de fase 1 (esquema core y RLS).
Hosting: frontend en Cloudflare Pages (plan gratuito); backend en Cloudflare Workers (a confirmar al llegar a la fase 2).

## 4. Arquitectura

Monorepo: `apps/web`, `apps/api` y tipos compartidos en `packages/shared`.

**Regla central:** ningún componente llama a Supabase directamente. Todo acceso a datos pasa por una capa de servicios en `apps/web/src/services/` (`alumnosService`, `pagosService`, `asistenciaService`, `ejerciciosService`, `rutinasService`, `murosService`, `bouldersService`). Cada servicio expone funciones tipadas (`getAlumnos`, `guardarBoulder`, etc.). En fase 1 usan el cliente de Supabase; en fase 2 se migran servicio por servicio a `fetch` contra la API sin tocar pantallas ni hooks. Ya están migrados `crearAlumno`, `registrarAsistencia`, la lectura/edición/baja de alumnos, el CRUD de pagos, la lectura/baja de asistencias, el CRUD de ejercicios de la biblioteca, el CRUD/duplicado/asignación de rutinas y los metadatos de muros/boulders. Las fotos de muros se comprimen y suben desde el cliente a Storage con la sesión del profe (RLS); la API gestiona sus metadatos y la baja de los objetos.

Seguridad: las políticas RLS de Postgres son obligatorias desde el día uno y se consideran definitivas. En fase 2 el backend valida el JWT de Supabase y aplica autorización por rol en middleware. El Worker usa el cliente `service_role` solo para `crearAlumno` y `registrarAsistencia`; para el resto crea un cliente por request con el JWT del usuario, de modo que RLS es la barrera efectiva en esas operaciones y la segunda barrera en las privilegiadas.

## 5. Roles y permisos

| Recurso | Profe | Alumno |
|---|---|---|
| Alumnos (datos, estado) | CRUD | Leer solo el propio |
| Pagos | CRUD | Leer solo los propios |
| Asistencia | CRUD | Leer solo la propia |
| Rutinas / planes | CRUD | Leer solo las asignadas a él |
| Biblioteca de ejercicios | CRUD sobre los propios; base de solo lectura | Leer |
| Muros y boulders | CRUD | Leer |

El rol vive en `usuario.rol` (`profe` | `alumno`). El registro de alumnos lo hace el profe; el alumno no se auto-registra. Nadie puede cambiar su propio rol. La cuenta de profe se crea una sola vez desde la app (`/registro-profe`), solo mientras no exista ningún profe; un índice único en la base lo garantiza.

## 6. Modelo de datos (inicial)

Tablas: `usuario`, `alumno`, `rutina`, `rutina_grupo`, `rutina_ejercicio`, `ejercicio`, `pago`, `asistencia`, `muro`, `muro_foto`, `boulder`, `boulder_marcador`.

- `usuario`: id (= auth.users.id), nombre, email, rol.
- `alumno`: id, usuario_id, plan contratado, clases_por_periodo, fecha_alta, activo. Los datos de contacto viven en `usuario`: `nombre`, `apellido` y `email`. Nombre y apellido son obligatorios y se muestran juntos; el email acompaña para distinguir alumnos homónimos.
- `pago`: id, alumno_id, periodo, monto, fecha, estado (`pagado` | `pendiente`). El estado "al día" se **deriva** del último período pagado, no se guarda.
- `asistencia`: id, alumno_id, fecha. Las clases restantes se **calculan** (clases del plan en el período menos asistencias), no se guardan en un contador.

Implementado en `supabase/migrations/202611230001_core_usuario_alumno_pago_asistencia.sql`: `usuario`, `alumno`, `pago` y `asistencia`, con RLS por rol/propietario, índices, trigger de `updated_at` y las funciones SQL `current_rol()`, `clases_restantes(p_alumno_id)` y `registrar_asistencia(p_alumno_id, p_fecha)`.

- `rutina`, `rutina_grupo`, `rutina_ejercicio`, `ejercicio`: esquema base en `supabase/migrations/202611230002_ejercicio_rutina.sql` y grupos en `supabase/migrations/202612090001_rutina_grupos.sql`. Una rutina pertenece siempre a un alumno y se organiza en grupos ordenados con título y nota opcional. Cada grupo contiene ejercicios ordenados con series, repeticiones o duración, descanso y notas. La duración (`duracion`) y el descanso (`descanso`) son texto libre de hasta 80 caracteres y se guardan tal cual los escribe el profe; la duración es obligatoria cuando la métrica es duración y el descanso es opcional. Antes eran segundos numéricos (`duracion_segundos`, `descanso_segundos`) y la migración `202612150001_rutina_texto_libre.sql` los convierte a texto legible (`45 s`, `1 min 30 s`, `2 min`). Una rutina debe tener al menos un grupo y al menos un ejercicio entre todos los grupos. Cada alumno puede tener varias rutinas activas al mismo tiempo. No hay reemplazo de rutina activa ni `RUTINA_ACTIVA_EXISTENTE`: quién se muestra lo decide el profe con el flag `activa` de cada rutina. Un ítem puede referenciar el catálogo (`ejercicio_id`) o ser un ejercicio libre (`nombre_libre`, hasta 80 caracteres), nunca ambos. Un libre puede pedir guardarse en la biblioteca (`guardarEnBiblioteca` con `categoria` y `medida`); en ese caso `guardar_rutina` crea el ejercicio propio en la misma transacción y vincula el ítem por `ejercicio_id`. Duplicar una rutina pide el alumno destino, copia sus grupos y ejercicios en una rutina nueva **activa** del destino y deja intacta la original. RLS: profe CRUD total sobre rutinas, grupos e ítems; alumno solo lectura de sus rutinas activas, sus grupos, sus ítems y los ejercicios referenciados (una rutina desactivada desaparece de su vista sin tocar los datos). Las funciones `guardar_rutina` (recibe `p_grupos`), `duplicar_rutina` (recibe `p_alumno_id`) y `asignar_rutina` resuelven las operaciones multi-fila de forma transaccional; ninguna desactiva otras rutinas del alumno. Índice único y RPC en `supabase/migrations/202612130002_rutinas_varias_por_alumno.sql` (reemplaza al modelo de una sola activa de `202612090004_rutina_reemplazo_activa.sql`); `202612130003_rutina_sin_etiqueta.sql` quita la etiqueta. Eliminar una rutina es físico: borra la rutina y, por cascada, sus grupos y ejercicios.
- Biblioteca de ejercicios: implementado en `supabase/migrations/202612090002_ejercicio_catalogo_fijo.sql` (catálogo base) y `supabase/migrations/202612130001_ejercicio_biblioteca.sql` (biblioteca). `ejercicio` tiene `nombre` (sin unicidad, para duplicar y guardar libres), `categoria` (`calentamiento` | `escalada` | `hangboard` | `fuerza` | `core` | `antagonistas` | `movilidad` | `enfriamiento`), `medida` (`repeticiones` | `tiempo`), `es_base` y `activo`, con 60 ejercicios base sembrados en español. Los base son de solo lectura para la app (un trigger `proteger_ejercicio_base` bloquea update/delete y cambios de `es_base`); el profe crea, edita, archiva y borra sus propios. Borrar un ejercicio en uso en rutinas responde `EJERCICIO_EN_USO` (409) con la cantidad y solo se ofrece archivar. No hay restauración de archivados en v1. RLS: profe y alumno leen todo el catálogo; insert/update/delete solo del profe y solo de filas con `es_base = false`. La API (`GET/POST /ejercicios`, `PATCH/DELETE /ejercicios/:id`, `POST /ejercicios/:id/duplicar`, `PATCH /ejercicios/:id/archivar`) es solo para profe.
- Escritura de alumnos, pagos y asistencia: implementado en `supabase/migrations/202611230003_alumno_estado_rls_escritura.sql`. RLS de escritura para el profe en `alumno` (insert/update; la baja es lógica con `activo = false`), `pago` (insert/update/delete) y `asistencia` (update/delete). **No hay política de insert en `asistencia`** para el cliente: el registro pasa por la API (`registrar_asistencia` con service role) para no saltarse las validaciones de negocio. La vista `alumno_estado` (`security_invoker = true`) expone por alumno los datos del usuario, `clases_restantes()`, `periodo_vigente`, `estado_periodo_vigente` y `al_dia`; es la fuente del listado y del detalle.
- `muro`: id, nombre, descripción, activo. `muro_foto`: id, muro_id, path y thumb_path en Storage, orden.
- `boulder`: id, muro_foto_id, nombre, grado, activo, visible, fecha_vencimiento (date, opcional). `activo` es el borrado lógico; `visible` controla si el alumno lo ve (el profe siempre lo ve y lo lista). El estado que se muestra es `vencido` si `fecha_vencimiento` es anterior a hoy, si no `oculto` cuando `visible = false`, y si no `visible` (precedencia: vencido > oculto > visible).
- `boulder_marcador`: id, boulder_id, tipo (`salida` | `mano` | `pie` | `final`), x, y, rx, ry (normalizados 0–1 respecto de la imagen).

Implementado en `supabase/migrations/202611230004_muro_boulder.sql`: `muro`, `muro_foto`, `boulder` y `boulder_marcador`, con RLS por rol (profe CRUD, alumno solo lectura de lo activo), bucket `muros` con escritura restringida al profe y la función transaccional `guardar_boulder`.

`supabase/migrations/202611230005_revocar_execute_anon.sql` revoca `EXECUTE` de `anon` en las funciones de negocio (Supabase lo otorga por defecto) y deja `registrar_asistencia` exclusiva de `service_role`.

`supabase/migrations/202611230006_seguridad_rls_scope.sql` endurece el acceso: `clases_restantes()` pasa a `security invoker` para que no exponga el estado de terceros vía RPC, las políticas de lectura del alumno exigen que su registro esté activo, se eliminan las políticas de `DELETE` físico de muros y boulders, se agrega un único `(alumno_id, fecha)` en `asistencia` y se revocan los privilegios por defecto de `EXECUTE` para funciones futuras.

`supabase/migrations/202612030001_boulder_visible_sin_color_toma.sql` quita `color_toma`, agrega `visible` (default `true`) y ajusta las políticas de lectura del alumno (`boulder` y `boulder_marcador`) para exigir `activo` y `visible` sobre un muro activo. La función `guardar_boulder` deja de recibir `p_color_toma`.

`supabase/migrations/202612040002_boulder_fecha_vencimiento.sql` agrega `fecha_vencimiento` (date, opcional) y actualiza `guardar_boulder` para recibir `p_fecha_vencimiento`. No cambia RLS: la columna viaja con las políticas existentes de `boulder`.

`supabase/migrations/202612100001_boulder_alumno_vencidos_rls.sql` endurece la lectura del alumno: `boulder_select` y `boulder_marcador_select` excluyen los vencidos (`fecha_vencimiento < current_date`) además de ocultos, inactivos o con muro inactivo.

`supabase/migrations/202612110001_current_rol_alumno_activo.sql` hace que `current_rol()` devuelva `NULL` para un alumno inactivo o sin fila en `alumno`. Así la baja se aplica en RLS, no solo con la redirección del frontend. `supabase/migrations/202612110002_muros_bucket_privado.sql` pasa el bucket `muros` a privado: las fotos se piden con URLs firmadas de una hora, el profe puede firmar cualquier objeto y el alumno activo solo los de muros activos. `anon` no puede leer ni listar el bucket; escritura y borrado siguen siendo exclusivos del profe.

Todas las tablas llevan `created_at`, `updated_at`. Borrado lógico (`activo`) para alumnos, muros, boulders y ejercicios propios (archivo); borrado físico para rutinas, marcadores, grupos, fotos (con limpieza de los objetos del bucket `muros`) y ejercicios propios sin uso.

## 7. Módulos

### 7.1 Auth
Login con email y contraseña vía Supabase Auth. El rol se lee siempre de `usuario.rol`, nunca del token. Redirección por rol tras el login: el profe inicia en `/alumnos` y el alumno en `/inicio`. Rutas protegidas por rol.
Si el usuario autenticado no tiene fila en `usuario`, o es alumno y su registro en `alumno` no está activo (o no existe), se lo redirige a `/sin-acceso`. La API y las políticas RLS también rechazan al alumno inactivo, aunque conserve un JWT válido. El inicio del alumno consulta su estado, su rutina activa y el acceso a los boulders disponibles.
Recuperación de contraseña para los dos roles: desde el login se pide el email (`/olvide-contrasena`), Supabase manda un link con `token_hash` y `type=recovery` a `/restablecer-contrasena` y ahí se define la contraseña nueva. El token no se verifica al abrir la página (la app usa `detectSessionInUrl: false`): primero se muestra un botón "Continuar" que llama a `verifyOtp` una sola vez, así un preview o un escáner del link no lo consume. Si el link es inválido, venció o ya se usó se muestra un estado propio y se ofrece pedir uno nuevo. Contraseña mínima de 8 caracteres al crear o restablecer (en el login no se valida la longitud, para no bloquear cuentas existentes). El alta de profe y las rutas de recuperación son públicas; el resto pide token.
Aceptación: un alumno que entra a una ruta de profe es redirigido; sin sesión se va a login; sin acceso se va a `/sin-acceso`; un link de recuperación vencido no deja cambiar la contraseña.

### 7.2 Gestión de alumnos (profe)
Listado con búsqueda y filtro por estado de pago. Alta, edición y eliminación con baja lógica: el alumno sale de los listados pero conserva pagos, asistencias y rutinas. Vista de detalle con datos, historial de pagos y asistencia. El listado muestra solo alumnos activos con nombre completo (nombre + apellido) y email, y permite buscar por cualquiera de los dos. La edición cambia nombre, apellido, plan, clases por período y fecha de alta. No hay reactivación en v1.
El alta no define contraseña: el profe ingresa nombre, apellido, email, plan, clases y fecha, y la API crea el usuario de Auth y devuelve un link de invitación (con `token_hash` y `type=invite`) para `/crear-contrasena`, donde el alumno define su contraseña por primera vez. La app no envía emails de invitación: el profe copia el link o lo comparte por WhatsApp. El profe nunca escribe contraseñas ajenas. Desde el detalle del alumno puede regenerar el link si se perdió o venció; si la cuenta ya estaba confirmada, el link pasa a ser de recuperación de contraseña y el link anterior deja de funcionar.
Aceptación: el profe puede registrar un pago y una asistencia desde el detalle, y el estado "al día" y las clases restantes se actualizan al instante. Un alumno recién dado de alta puede entrar con el link de invitación y crear su contraseña. Un link regenerado invalida al anterior.

### 7.3 Pagos y asistencia (profe)
Registro manual. Sin pasarela de pago. Edición y eliminación de registros con confirmación. El estado "al día" es derivado: existe un `pago` del período vigente (mes actual) con estado `pagado`; sin pago para el período, el estado es "Sin pago".

### 7.4 Rutinas y biblioteca (profe)
CRUD de rutinas, incluida la eliminación definitiva con confirmación; asignar una rutina a un alumno; duplicar una rutina existente eligiendo el alumno destino (la copia nace activa). El detalle del alumno tiene una sección **Rutinas** con el listado de sus rutinas (nombre, cantidad de ejercicios y badge Activa/Inactiva) y las acciones Editar, Ver, Activar/Desactivar (desactivar pide confirmación; activar no) y Eliminar con confirmación. **Ver** abre `/rutinas/:rutinaId/vista`, una previsualización de la vista del alumno (misma tarjeta por ejercicio, grupos, notas y ayuda) sin navegación inferior, con encabezado "Vista del alumno", botón para volver al detalle del alumno y acceso a Editar; funciona también para rutinas inactivas y muestra las notas como las ve el alumno. El botón **Agregar rutina** ofrece dos caminos: crear una nueva (va al editor con el alumno preseleccionado) o copiar una existente de cualquier alumno. Guardar una rutina existente conserva su estado `activa`. La biblioteca (`/rutinas/biblioteca`) lista los ejercicios agrupados por categoría con búsqueda y filtros Todos / Base / Mis ejercicios: el catálogo base solo se duplica ("Duplicar a mis ejercicios"); los propios se crean, editan, archivan y borran (con confirmación; si están en uso se muestra la cantidad y solo se ofrece archivar). El selector de ejercicios de una rutina se elige desde esa misma biblioteca, agrupado por categoría, con búsqueda por nombre. También se puede agregar un ejercicio libre escribiendo su nombre; por defecto tiene activado "Guardar en mi biblioteca" con categoría y medida, y al guardar la rutina se crea como ejercicio propio vinculado por id; si el interruptor está apagado, queda solo como nombre libre en la rutina. Cada rutina se organiza en grupos editables: título, nota opcional, reordenar, duplicar y eliminar con confirmación y conteo de ejercicios. Los ejercicios se pueden reordenar dentro del grupo o mover a otro grupo. No se puede eliminar el último grupo ni guardar una rutina sin ejercicios. El descanso y la duración de los ejercicios por tiempo se cargan como texto libre, sin atajos ni validación de formato: se guarda exactamente lo que escribe el profe y se muestra tal cual en el editor, el resumen y la vista del alumno. El descanso es opcional (vacío equivale a sin descanso indicado); la duración es obligatoria cuando la métrica es duración. Ambos aceptan hasta 80 caracteres. Al guardar una rutina se vuelve al listado con confirmación; si se intenta salir con cambios sin guardar, se pide confirmación.
Aceptación: el alumno ve la rutina vigente apenas el profe la guarda, con sus grupos en orden. Varias rutinas del mismo alumno pueden estar activas a la vez; al desactivar una, el alumno deja de verla y puede reactivarla desde el detalle. Renombrar un ejercicio propio actualiza las rutinas que lo referencian por id. Un ejercicio base no se puede editar ni borrar.

### 7.5 Boulders y muros (profe)
La pantalla principal del profe es **Boulders** (`/boulders`). Muros y fotos pasan a ser una gestión secundaria (`/boulders/muros`), accesible desde el encabezado del listado y desde el formulario de boulder. El subtítulo usa pluralización correcta (`1 boulder · 1 visible`, `2 boulders · 2 visibles`).

El listado global muestra todos los boulders activos de muros activos, más recientes primero, con filtros combinables por muro, grado y estado. Cada tarjeta muestra la miniatura de la foto (con carga diferida, ~400 px) y solo los marcadores de ese boulder, el nombre, el grado, el estado, el muro y la foto, y la fecha de vencimiento si existe. Los datos se obtienen en una sola consulta con join (boulder + foto + muro + marcadores) y la paginación es incremental con "Mostrar más". El estado vacío ofrece "Nuevo boulder", que abre el editor con el selector de foto.

Crear o editar un boulder: elegir nombre, grado y fecha de vencimiento opcional, elegir una foto existente o subir una nueva, y colocar marcadores de los cuatro tipos tocando la foto. El selector de foto agrupa por muro y muestra miniaturas; si solo existe una foto se preselecciona. Al cambiar la foto de un boulder con marcadores se pregunta si conservarlos (se mantienen las coordenadas normalizadas) o empezar de cero. Desde el mismo editor se puede crear un muro nuevo con nombre y subirle una foto. Los marcadores se diferencian por color fijo por tipo, forma y etiqueta (ver DESIGN.md), con relleno semitransparente, trazo de color y halo oscuro para leerse sobre cualquier foto sin tapar la presa. El mismo dibujo se usa en editor, detalle y miniaturas. El editor (react-konva) tiene una barra con **Mover** y los cuatro tipos: Mover selecciona, arrastra y redimensiona; elegir un tipo activa el modo agregar con ayuda contextual y cancelar. En modo agregar, tocar un marcador lo selecciona sin crear otro; tocar vacío crea un único marcador, vuelve a Mover y lo deja seleccionado. En Mover, tocar vacío deselecciona. Solo el marcador seleccionado se elimina. Cada marcador tiene una zona táctil invisible de al menos 44 px; el canvas bloquea el scroll solo durante arrastre/redimensión. En mobile el editor permite hacer zoom con pinch y, en todos los tamaños, con botones `+`/`−` y restablecer ubicados debajo de la foto, fuera del lienzo. Con zoom activo, arrastrar sobre la foto la recorre; en mobile el paneo también funciona durante el pinch. El zoom se mantiene hasta restablecerlo y el bloqueo del scroll se limita a la interacción con el lienzo. Un botón de ojo oculta marcadores y tiradores mientras se mantiene presionado, sin borrar ni guardar. Sin líneas conectoras. Coordenadas normalizadas 0–1. Las fotos se comprimen y redimensionan en el cliente antes de subirlas a Storage (WebP ~1600 px + miniatura).

El detalle de un boulder muestra la foto más grande que la miniatura y ofrece zoom de solo lectura: pinch, paneo con la foto ampliada y botones `+`/`−`/restablecer debajo de la foto, sin editar marcadores. La leyenda de tipos de marcador se muestra solo en la vista del alumno.

La gestión de muros lista los muros activos con portada y cantidad de boulders, permite crear uno nuevo y entrar al detalle para editar nombre/descripción, subir fotos, eliminar fotos y dar de baja el muro. Antes de eliminar una foto o dar de baja un muro se avisa cuántos boulders se ven afectados y se pide confirmación explícita. Eliminar una foto es físico: borra la foto, sus boulders y sus marcadores. Dar de baja un muro es lógico: conserva fotos y marcadores y solo lo saca de los listados. Toda acción de muro/foto muestra un toast de resultado.

Ocultar un boulder lo saca de la vista del alumno sin borrarlo; eliminarlo es una baja lógica (`activo = false`) que lo saca de todos los listados. Un boulder vencido se marca como vencido y tiene prioridad sobre oculto/visible. El alumno solo ve boulders activos, visibles y no vencidos; esto lo garantizan las políticas RLS de `boulder`/`boulder_marcador` y el filtro de la consulta, así que ocultos y vencidos tampoco se pueden leer con una consulta directa con su JWT.
Aceptación: un boulder guardado se vuelve a abrir idéntico en cualquier tamaño de pantalla; el profe puede editarlo, ocultarlo/mostrarlo o eliminarlo, y el alumno deja de verlo al ocultarlo. Cambiar la foto conservando marcadores no altera su posición relativa.

### 7.6 Grados
Escala francesa. Orden canónico (no alfabético): `4, 4+, 5, 5+, 6a, 6a+, 6b, 6b+, 6c, 6c+, 7a, 7a+, 7b, 7b+, 7c, 7c+, 8a`. Se implementa una función `compareGrados` y se usa en todo ordenamiento y filtro; se prueba con tests. Implementado en `packages/shared/src/grados.ts` con `GRADOS`, `compareGrados` y `esGradoValido`.

### 7.7 Vista del alumno
Navegación inferior con cuatro pestañas: Inicio, Rutina, Boulders y Perfil.

- Inicio: saludo, clases restantes con barra de progreso, estado de pago del período vigente, resumen de la rutina activa más reciente (primeros 3 ejercicios) con el mismo formato descriptivo de series, repeticiones o tiempo y descanso, y un acceso a **Boulders**.
- Rutina (`/rutina`): si el alumno tiene una sola rutina activa se abre directo su detalle; si tiene varias, muestra una lista de tarjetas (nombre y cantidad de ejercicios) que llevan al detalle en `/rutina/:rutinaId`, con botón de vuelta a la lista. El detalle es completo, organizado por grupos. Cada grupo muestra su título con la primera letra en mayúscula solo al mostrarse y su nota. Cada ejercicio es una tarjeta con el nombre y tres datos etiquetados: Series (`3 series`), Repeticiones (`10 repeticiones`) o Tiempo por serie (el texto de duración guardado tal cual, por ejemplo `40 segundos` o `1 min 30 s`), y Descanso entre series (el texto de descanso guardado tal cual, por ejemplo `45 s` o `1 min 30 s`) o `Sin descanso indicado`; debajo va la nota del profe. Al inicio se muestra la ayuda: `Series: cuántas veces repetís el ejercicio. Descanso: tiempo de pausa entre una serie y la siguiente.`
- Boulders (`/alumno/boulders`): listado de boulders disponibles (activos, visibles y no vencidos) ordenado por más recientes primero, con una tarjeta por boulder que muestra solo el nombre y el grado, chips de filtro por grado presentes en orden canónico, carga incremental ("Mostrar más") y estado vacío "Todavía no hay boulders disponibles". Se resuelve en una sola consulta, sin consultas por tarjeta; el filtro por grado se aplica sobre ese resultado. Al tocar una tarjeta se abre el detalle de solo lectura (`/alumno/boulders/:boulderId`) con la foto, sus marcadores, la leyenda y nombre + grado, sin acciones de edición, ocultar ni eliminar. El detalle incluye zoom de solo lectura reutilizando la lógica del editor: pinch, paneo con la foto ampliada y controles `+`/`−`/restablecer debajo de la foto.
- Perfil: datos de la cuenta, selector de tema y salir.

Las rutas legacy del alumno `/muros`, `/muros/:muroId` y `/muros/:muroId/fotos/:fotoId` ya no existen y redirigen a `/alumno/boulders`. Si las abre el profe, se redirigen a `/boulders`, `/boulders/muros/:muroId` y `/boulders/muros/:muroId` respectivamente (sin cambios). Las rutas del profe siguen siendo `/boulders`, `/boulders/nuevo`, `/boulders/:boulderId`, `/boulders/:boulderId/editar`, `/boulders/muros` y `/boulders/muros/:muroId`. Implementado en `apps/web/src/features/alumno/`, `apps/web/src/features/muros/MurosRoutes.tsx` y `apps/web/src/App.tsx`.

### 7.8 PWA
Manifest, íconos, instalable. Sin promesas de offline para datos en v1.

Actualizaciones: `vite-plugin-pwa` con `registerType: 'prompt'`. La app **nunca recarga sola**: cuando hay un service worker nuevo muestra un aviso discreto con "Hay una versión nueva", botón "Actualizar" (activa el service worker nuevo y recarga) y "Después". Si hay cambios sin guardar en un formulario, el aviso lo menciona. "Después" oculta el aviso solo en memoria durante la sesión actual; al volver a abrir la app, si sigue habiendo una versión en espera, el aviso reaparece. Se busca actualización al volver a primer plano (`visibilitychange`) y cada 30 minutos mientras la app está abierta, cubriendo la PWA de iOS, que se suspende en lugar de cerrarse.

Caché: precache solo de archivos estáticos propios (JS, CSS, HTML, íconos, fuentes, manifest). Las llamadas a Supabase (auth, REST y API de storage) y a la API propia usan `NetworkOnly`, jamás se cachean. Las fotos firmadas de Storage usan `NetworkFirst` con expiración para no mostrar imágenes obsoletas. `public/_headers` de Cloudflare Pages fija `Cache-Control: no-cache` para `/sw.js`, `/index.html`, el manifest y el fallback de navegación, y `public, max-age=31536000, immutable` para `/assets/*` (los defaults de Pages son `public, max-age=0, must-revalidate`; las reglas más específicas usan `! Cache-Control` para reemplazar el valor sin concatenarlo).

Versiones viejas abiertas: si una carga dinámica falla (`vite:preloadError`), se recarga la página una sola vez por sesión de pestaña con una guarda en `sessionStorage`, evitando bucles en lugar de dejar una pantalla en blanco. La guarda se limpia al aplicar una actualización desde el aviso.

Versión visible: la pantalla Más muestra la versión de la app (hash corto del commit de git, o `dev` si no está disponible) para confirmar qué build corre cada persona.

Procedimiento de prueba manual:
1. `pnpm --filter @pale/web build && pnpm --filter @pale/web preview` con una pestaña abierta. Hacer un cambio visible, volver a buildear y dejar la pestaña vieja abierta. Al volver a primer plano (cambiar de pestaña y regresar) debe aparecer "Hay una versión nueva" sin recargar; al tocar "Actualizar" se activa el SW nuevo, la página se recarga y se ve el cambio.
2. Con el aviso visible, tocar "Después", cerrar y reabrir la app (o recargar): el aviso debe reaparecer si el SW en espera sigue pendiente.
3. Escribir en un formulario con cambios sin guardar y provocar una actualización: el aviso debe mencionar los cambios sin guardar y no recargar hasta tocar "Actualizar".
4. En la pestaña vieja, navegar a una ruta lazy (por ejemplo `/boulders/nuevo`) después de un deploy: si el chunk falla, la página se recarga una sola vez y no entra en bucle.
5. En un deploy de Cloudflare Pages, verificar con `curl -I` que `/sw.js`, `/index.html` y `/manifest.webmanifest` responden `Cache-Control: no-cache`, y que un archivo de `/assets/*` responde `public, max-age=31536000, immutable`.
6. Confirmar en Más que se muestra la versión del build y que coincide con el commit desplegado.
7. Con las DevTools en offline o bloqueando una request a Supabase/API, confirmar que no se sirven datos cacheados (NetworkOnly) y que una foto no reemplazada no queda servida desde una copia vieja (NetworkFirst).

## 8. Diseño

La dirección visual vive en `DESIGN.md` y es obligatoria: estrictamente monocromo, fiel al logo, temas claro y oscuro con selector, mobile-first (el profe usa la app desde el celular). Las pantallas de referencia están en `design/`. Componentes de shadcn/ui personalizados con los tokens de `DESIGN.md`, nunca estilos ad hoc por pantalla.

## 9. Convenciones de código

TypeScript estricto, sin `any`. Validación con Zod en el borde (formularios y respuestas). Componentes pequeños, lógica en hooks, datos en servicios. Nombres de dominio en español (`alumno`, `rutina`, `muro`), nombres técnicos en inglés. Commits chicos y por funcionalidad. Tests sobre lógica pura (grados, cálculo de clases restantes, estado de pago).

## Entornos, seguridad y operación

Dos proyectos de Supabase (desarrollo y producción) en la región São Paulo, con migraciones versionadas en el repo mediante la CLI de Supabase; nada de cambios a mano desde el panel. El rol vive en `usuario.rol`, nunca en `user_metadata` (lo edita el propio usuario). Registro público desactivado, con una excepción acotada: el bootstrap único de profe (`POST /auth/profe`), que solo funciona mientras no exista ningún profe en la base. El alta de alumnos la hace el profe desde la app mediante la API, porque requiere la service role key, que jamás va en el frontend; la API crea el usuario de Auth y genera el link de invitación con `generateLink` para que el profe lo comparta; no se envían emails de invitación. Recuperación de contraseña vía Supabase Auth: en desarrollo alcanza con el email integrado (muy limitado) y para producción hace falta SMTP propio con el dominio verificado, más el allowlist de Redirect URLs (`/crear-contrasena` y `/restablecer-contrasena`; la app corre en `FRONTEND_URL`, sin barra final en Site URL). El template "Reset password" de producción arma el link con `{{ .TokenHash }}` y `type=recovery` apuntando a `/restablecer-contrasena`, porque el `action_link` por defecto consume el token al abrirse. Turnstile en el login (si `VITE_TURNSTILE_SITE_KEY` está configurada, con CAPTCHA habilitado en Supabase Auth) y rate limiting nativo de Cloudflare Workers en el bootstrap `/auth/profe` (10 requests por minuto por IP y colo). `CORS_ORIGIN` solo acepta orígenes `https` (o `http://localhost` en desarrollo) y patrones de preview acotados al proyecto, como `https://*.palestrapp-7o3.pages.dev`; se rechazan wildcards amplios como `https://*.pages.dev`. Cabeceras de seguridad y CSP estricta en Cloudflare Pages (`_headers`), secretos solo en variables de entorno, build de producción que rechaza apuntar al Supabase de desarrollo, CI con typecheck, lint, tests, build y escaneo de secretos, y Dependabot.

Fotos: se comprimen en el cliente a WebP de unos 1600 px y se genera una miniatura para los listados. Consultas derivadas (clases restantes, estado de pago) en vistas o funciones SQL. Políticas RLS con `(select auth.uid())` e índices en las columnas que usan.

Operación: workflow de GitHub Actions con `pg_dump` semanal cifrado hacia Cloudflare R2 (se omite hasta configurar `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` y `R2_BUCKET`), otro con un request liviano cada pocos días para evitar la pausa por inactividad del plan gratuito (con `SUPABASE_URL` y `SUPABASE_ANON_KEY`), y CI con typecheck, lint, tests, build y escaneo de secretos en cada pull request. Sentry y un monitor de disponibilidad gratuitos.

## 10. Plan por fases

Fase 0: repo, Vite, Tailwind/shadcn, tokens de diseño, PWA base, proyecto Supabase.
Fase 1: esquema + RLS, auth y roles, alumnos, pagos y asistencia, rutinas, muros y boulders, vista del alumno.
Fase 2: API propia en `apps/api`, migración servicio por servicio, primeros endpoints con lógica de negocio (registrar asistencia descontando clases).
Fase 3: pulido de UI, despliegue, feedback de la comunidad.

## 11. Decisiones abiertas

1. **Resuelta:** un solo profe en v1. El índice `usuario_un_solo_profe` lo garantiza en la base y el alta inicial es el bootstrap de `/registro-profe`; si algún día hace falta un segundo profe, se saca el índice y se agrega el alta desde la sesión del profe.
2. Si hace falta notificar al alumno (vencimiento de pago, rutina nueva) y por qué canal; push en iOS exige que la PWA esté instalada.
3. **Resuelta:** el plan es por cantidad de clases. `clases_restantes = clases_por_periodo - asistencias del período pagado`. Las clases no usadas no se acumulan.
4. **Resuelta:** se usa Cloudflare Workers (plan gratuito) con service role key de Supabase como secreto del Worker, JWKS asimétrico para validar el JWT y `CORS_ORIGIN` para restringir los orígenes del frontend: una lista separada por comas con URLs exactas o patrones de subdominio acotados al proyecto (`https://*.palestrapp-7o3.pages.dev`), de forma que las previews de Cloudflare Pages funcionen sin actualizar el secreto en cada deploy. Solo se aceptan orígenes `https` (o `http://localhost` en desarrollo).
5. Si un alumno puede registrar sus propios encadenes (hoy: no).
6. **Resuelta:** las asistencias solo se registran en el mes calendario vigente y requieren un pago `pagado` de ese período.
