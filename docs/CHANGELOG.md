# CHANGELOG.md

Se agrega una línea cada vez que una feature pasa a `hecho`, en el mismo commit.



## 2026-12-12 (trabajo del club: notas, PDF de la ficha y datos honestos)
Sale del informe "Quejas del scouting en clubes chicos": al club chico le duele verificar al jugador que le acercan y llevarlo a la comisión.
- SEG-003 (en testing): cada jugador de la lista de seguimiento guarda estado (RN-055, aprobada por el PO), quién lo acercó, notas y link de video. La lista se filtra por estado y la ficha muestra "Tus notas". Cambio del modelo canónico aprobado por el PO (migración 0005). `PATCH /seguimiento/{jugador_id}`.
- JUG-009 (en testing): "Descargar PDF" en la ficha arma una hoja para la comisión con los datos, el rendimiento contra su liga, fortalezas y debilidad, y las notas del seguimiento.
- RN-015 (cambio aprobado por el PO): el promedio de la posición es de la misma liga, como los percentiles.
- UI-025 (en testing): la tarjeta, la ficha y los PDF dicen la temporada de los datos y si la liga tiene datos básicos. La portada marca B Metropolitana como "datos básicos". No se nombra a los proveedores. RN-014 actualizada.
## 2026-12-12 (destacados del ascenso más rápidos)
- UI-024 (en testing): `GET /jugadores/destacados/ascenso` devuelve los destacados del ascenso (RN-054) en un solo pedido. Antes eran un pedido por liga, que además esperaba a que cargaran las ligas. El servidor los guarda 10 minutos en memoria y a cada usuario solo le marca cuáles sigue. La pantalla de filtros los pide apenas abre.
## 2026-12-12 (revisión de datos: trayectoria y valor de mercado)
- JUG-003: el club actual de la trayectoria suma la temporada de la estadística vigente (RN-032, aprobada por el PO el 12/12/2026). Antes, en la ficha de Sebastián Villa el club actual terminaba en 2025 y un club anterior mostraba 2026. Los clubes con nombre repetido ya no chocan en la lista.
- DAT-002: verificado que los € 9.000.000 de Santiago Beltrán son de su propia fila de Transfermarkt y no de Lucas Beltrán. No cambia el cruce; se suman las dos filas reales al fixture con sus tests.

## 2026-12-12 (Buscar en celular y tablet)
- UI-023 (en testing):
  - La pantalla de filtros muestra "Destacados del ascenso": los 3 de mayor rating de cada liga del ascenso con datos (RN-054, propuesta).
  - En celular, las tarjetas van de a dos en formato compacto, y los destacados son filas horizontales para que los 3 se vean de una. En tablet, la última que queda sola y los destacados pasan a formato horizontal.
  - Tocar la foto o el nombre abre la vista rápida, y el pie queda con "Comparar" y "Ver ficha".
  - El rating va siempre con 2 decimales y las recuperaciones con 1. En la ficha, los minutos no llevan decimales.

## 2026-12-12 (espera de Buscar)
- UI-022 (en testing): la primera carga de Buscar usa el esqueleto de tarjetas de UI-005 y, si pasan 4 segundos, avisa "Está tardando más de lo normal. Seguimos buscando…".

## 2026-12-12 (Buscar más rápido)
- UI-021 (en testing): los percentiles se calculan una vez por pedido y solo para las ligas de la página, no en cada conteo. Con 5.300 jugadores, la búsqueda sin filtros pasó de 1,6 s a 0,07 s. Los destacados ya no se piden a las ligas sin datos, la primera carga muestra tarjetas de espera y el pie ya no dice "Equipo 04 · UADE".

## 2026-12-12 (métricas por posición y tanda de revisión)
- JUG-008 (en testing): la tarjeta muestra cuatro métricas según la posición (RN-053, aprobada por el PO): el delantero ve goles y asistencias, el arquero minutos, partidos y rating, etc. `GET /jugadores` suma `partidos_jugados`, `goles` y `asistencias`.
- UI-020 (en testing): el panel lateral trae la ficha y, sin percentil, dice cuánto está sobre o bajo el promedio de la posición ("+9 pts sobre el promedio"), y suma goles y asistencias. La ficha dice "+9 pts" en los porcentajes y sus datos clave son Goles, Asistencias, Rating y Minutos (la edad queda arriba). El comparador marca al mejor como "Líder", el más bajo queda solo con el color (RN-006), el aviso de fuentes es una nota gris con "i" y avisa si las posiciones son distintas. La barra superior es opaca y cambia el subtítulo del inicio.

## 2026-12-12 (percentiles y panel lateral)
- JUG-007 (en testing): `GET /jugadores`, `GET /seguimiento` y `GET /jugadores/{id}` devuelven `percentiles` (RN-051, aprobada por el PO): de 0 a 100 entre los jugadores de la misma liga y posición con al menos 450 minutos; `null` si no es comparable o hay menos de 10. En la tarjeta, la barra muestra el percentil en verde (75 o más), ámbar o rojo (25 o menos), las recuperaciones suman barra y el rating toma el color de su banda; sin percentil, todo queda como antes. La ficha dice "Percentil 90 · alto" en cada métrica.
- UI-019 (en testing): "Vista rápida" en cada tarjeta de Buscar abre un panel lateral con las métricas, sus percentiles, las fortalezas y la debilidad (RN-052, propuesta), y los botones Ver ficha, Comparar y seguimiento, sin perder los resultados. Se cierra con Escape, "Cerrar" o tocando afuera, y el foco vuelve al botón.

## 2026-12-12 (tema oscuro más legible)
- UI-018 (en testing): en el tema oscuro las tarjetas y superficies son un poco más claras que el fondo (que sigue en el grafito de la marca), los textos secundarios suben de contraste (de 4,7:1 a 6,2:1 contra las tarjetas) y las fotos con fondo blanco se atenúan apenas. El PDF de la comparación ya salía sobre fondo blanco: no cambia. Solo frontend.

## 2026-12-11 (foto en la ficha y detalles de diseño)
- JUG-006 (en testing): la ficha (`GET /jugadores/{id}`) y la comparación (`POST /comparaciones`) también devuelven `foto_url` y muestran la foto del jugador, con las iniciales si no hay o no carga.
- BUS-011 (en testing): sin liga elegida (o sin ningún filtro) también hay destacados: el mejor rating de cada liga, en el orden del selector, hasta 3, con la etiqueta "Mejor rating · <liga>". Un pedido por liga, así nunca se ordena por rating mezclando fuentes (RN-029, RN-050).
- UI-017 (en testing): "Ordenar por" va en una línea; los botones dorados al pasar el mouse se aclaran en vez de pasar a gris oscuro; las recuperaciones por partido de la tarjeta van siempre con un decimal ("2,0"). Solo frontend.

## 2026-12-11 (pulido de Buscar)
- UI-016 (en testing): en los resultados el paso actual es "2 Elegir" y "1 Buscar" vuelve a los filtros. Las tarjetas de una misma fila quedan alineadas aunque un nombre ocupe dos líneas (subgrid). "Recuperaciones" pasa a "Recup. por partido". Cada destacado dice por qué está: "#1 en rating" y, entre los destacados, "Más minutos" o "Mejor % de pases"; la sección es más compacta. Solo frontend.

## 2026-12-11 (desplegables, destacados y fotos)
- UI-015 (en testing): la lista que se abre en los desplegables (Posición, Liga, Ordenar por, Rol) deja de verse con el estilo del sistema: bordes redondeados, fondo y sombra de las tarjetas, la opción elegida en dorado suave y la de debajo del puntero en gris. Usa el select personalizable de CSS: sigue siendo un `<select>` nativo, así que el teclado y el lector de pantalla no cambian. En Safari y Firefox queda la lista del sistema. Solo frontend.
- BUS-011 (en testing): con una liga elegida, arriba de los candidatos aparece "Destacados": hasta 3 jugadores de la búsqueda con mayor rating y al menos 900 minutos (RN-050, propuesta). Solo en la página 1; un destacado no se repite en los candidatos; si el pedido falla, no aparece. Solo frontend: usa `GET /jugadores` con `orden=rating`.
- JUG-006 (en testing): `jugador.foto_url` (migración 0004, modelo aprobado por el PO). La sincronización guarda la URL de la foto de API-Football (`photo`) y de Sportmonks (`image_path`, sin la imagen genérica); `GET /jugadores` y `GET /seguimiento` la devuelven. Si no hay foto guardada, se usa la del CDN público de API-Football por `id_api_football` (sin clave ni resincronizar). La tarjeta muestra la foto y, si no hay o no carga, las iniciales. En Buscar, un destacado no se repite en los candidatos.

## 2026-11-27 (home: mini demos y demo guiada)
- UI-014 (en testing): las dos secciones de la home debajo del hero dejan de ser tres tarjetas iguales. "Por qué StatsLine" pasa a ser un bento: la razón de los filtros ocupa la tarjeta grande y cada razón muestra una mini demo de la app (chips que se aplican y los primeros candidatos, barras verde, amarilla y roja, la estrella del seguimiento) en lugar de un ícono. "Cómo funciona" pasa a ser una demo guiada: los tres pasos son pestañas y una ventana de la app avanza sola cada 4 segundos cuando la sección está en pantalla, con "Pausar demo"; elegir un paso la frena y las flechas del teclado recorren los pasos. Las cifras son de ejemplo ("Jugador A/B/C", rótulo "Ejemplo"). Con movimiento reducido nada se mueve solo. Solo frontend.

## 2026-11-27 (filtros alineados)
- UI-009: en los filtros de Buscar, el cuadro de "Presupuesto máximo (EUR)" quedaba 24 px más arriba que los demás por la ayuda "Cualquier monto, en euros." que tiene debajo. Ahora los campos comparten la grilla (rótulo, cuadro y ayuda, con subgrid): todos los cuadros de una fila quedan a la misma altura, también en "Métricas tácticas" cuando un rótulo ocupa dos renglones. Solo frontend.

## 2026-11-27 (pie de página en el celular)
- UI-006 (en testing): en pantallas de menos de 768 px el pie va en una sola columna alineada a la izquierda: logo, "Datos de ligas del fútbol argentino", los links (de 44 px de alto) y, separado por una línea, "Equipo 04 · UADE". Antes los elementos quedaban sueltos y la nota alineada a la derecha. En escritorio no cambia. Solo frontend.

## 2026-11-27 (barra intermedia en amarillo)
- CMP-007 (en testing): en la comparación, la barra del jugador que no es Mejor ni Peor pasa de gris a amarillo (token `--medio`, con su versión para modo oscuro); verde el Mejor y rojo el Peor siguen igual. La leyenda suma "Intermedio" y el PDF (CMP-002) usa los mismos colores. Solo frontend.

## 2026-11-27 (nombre del usuario con mayúscula inicial)
- UI-012 (en testing): el nombre del usuario se muestra con mayúscula inicial ("tiago marin" → "Tiago Marin") en el menú, en el celular y en escritorio, y en los avisos "Hola, Tiago." y "Cuenta creada. Bienvenido, Tiago."; no cambia lo guardado. Lo hacen `nombrePropio` y `primerNombre` (`utilidades/formato.ts`): las partículas van en minúscula ("María de la Cruz"), las partes con guion o apóstrofe se tratan por separado ("Ana-María", "O'Brien") y una palabra que ya mezcla mayúsculas y minúsculas no se toca ("McDonald"). No se aplica al club ni a los jugadores, y no cambia lo que se manda a la API. Solo frontend: sin backend ni migraciones.

## 2026-11-27 (segunda tanda de mejoras)
- JUG-004 (en testing): la API suma `nombre_completo` (nombre de pila y apellido, o lo que haya, o el `nombre` de la fuente; **RN-038**) en búsqueda, seguimiento, ficha y comparación, y la interfaz lo muestra en todos lados: tarjetas, ficha, comparación, barra de selección, buscador, avisos de seguimiento, PDF e iniciales del avatar. Sin columnas nuevas ni migraciones. La búsqueda por nombre no cambia.
- UI-013 (en testing): títulos y cifras destacadas en Archivo extendido (el ancho del logotipo), con tokens en `base.css`. No se carga ninguna fuente nueva.
- UI-012 (en testing): la barra de escritorio pasa a ser una isla flotante del ancho de la página, que se compacta al scrollear, con "Buscar jugadores" y "Seguimiento" a la vista y un menú (el mismo componente que el del celular) con nombre y club, "Ayuda", "Términos", WhatsApp y "Salir". "Buscar" pasa a "Buscar jugadores" y "Ver tour" a "Ayuda".
- UI-011 (en testing): el título del hero es 1,5 veces más grande, se escribe letra por letra al cargar la home (una vez por carga, con el texto completo accesible) y después entra el resto escalonado. "Cómo funciona" tiene la misma microanimación que "Por qué StatsLine". Arreglo: las animaciones de entrada con `both` anulaban el hover; pasan a `backwards`. La tarjeta de ejemplo del hero ya no dice quién es más barato.
- CMP-007 (en testing): en cada métrica los jugadores van uno debajo del otro, con nombre completo, barra de ancho completo y número; Mejor en verde, Peor en rojo, diferencias y promedio en el tooltip. Las tarjetas "Métricas ganadas" y "Diferencia de valor" se reemplazan por un resumen por jugador ("Gana en 3 de 8: …" y su valor de mercado). Se elimina todo lo de "el más barato" de la interfaz (**RN-006** actualizada; la API sigue devolviendo `diferencia_valor_eur` y `mas_barato_id`). **RN-037** queda confirmada.
- CMP-002 (en testing, pasa de R2 al MVP): "Exportar PDF" funciona. Abre un diálogo con notas opcionales (hasta 500 caracteres, no se guardan) y descarga `StatsLine-comparacion-AAAA-MM-DD.pdf`, A4 vertical de 1 o 2 páginas, armado en el navegador con jsPDF (se carga solo al exportar). Lleva encabezado con club y fecha, jugadores, búsqueda usada, métrica por métrica con Mejor/Peor escritos, resumen, notas y pie; sin radar, temporada ni proveedores (**RN-014** actualizada).
- UI-009: los chips de filtros aplicados y las etiquetas de la barra de selección pasan a 28 px de alto, con el área de toque de la "×" de 28 px por un `::after` (WCAG 2.2).
- INF-002: el E2E usa los nombres completos, la barra nueva, el resumen por jugador y verifica la descarga del PDF.

## 2026-11-27 (Buscar en dos pasos, tarjetas y comparación en columnas)
- UI-009 (en testing): Buscar se parte en dos pantallas. La primera son solo los filtros, con "Ver resultados" como botón principal y "Guardar perfil de búsqueda" como secundario; recién al tocar "Ver resultados" se piden y muestran los candidatos, con "Modificar filtros" para volver. Se eliminan las plantillas de búsqueda, los filtros en vivo, la tabla, el panel de detalle y el panel de filtros que sube desde abajo.
- UI-010 (en testing): tarjeta de jugador rediseñada con avatar, todos los datos y barras en los porcentajes, usada en Buscar y en Seguimiento (que ahora también permite comparar). La barra de selección dice "Jugadores a comparar" con etiquetas más chicas. La ficha suma datos clave, métricas con número grande y diferencia contra el promedio.
- CMP-006 (en testing): la comparación muestra a los jugadores en columnas de izquierda a derecha (también en el celular) y cada métrica con una celda por jugador: número en grande, barra proporcional a ese número, "Mejor" en verde y "Peor" en rojo. Se muestra siempre el nombre completo (se terminó el "A · L."). La línea del promedio sale de las barras (queda en el tooltip y en una casilla). **RN-037** actualiza la escala de las barras. **Pendiente:** si la fuente abrevia el nombre ("L. Magallán"), mostrar el nombre de pila completo requiere un campo nuevo en la API.

## 2026-11-27 (navegación móvil)
- UI-008 (en testing): en el celular la barra de arriba pasa a ser una píldora flotante con un botón de menú (hamburguesa) que abre un panel con todas las opciones: Buscar, Seguimiento, Ver tour, Términos, WhatsApp y Salir (o Inicio, Ingresar y Registrarse sin sesión). Antes, con sesión iniciada, el celular no tenía cómo ir a Buscar ni a Seguimiento: el CSS ocultaba los links y no había botón de menú. La barra de escritorio no cambia. Solo frontend.

## 2026-11-27 (rediseño del hero)
- UI-003: el hero se reordena para que no quede espacio vacío, sobre todo en el celular. Suma la etiqueta "Para clubes del fútbol argentino", el botón principal a ancho completo en mobile, una **tarjeta de ejemplo de comparación** con barras que se llenan solas al cargar (rótulo "Ejemplo", cifras ilustrativas), las ligas en una sola fila deslizable y un indicador "Ver cómo funciona". En el celular el hero **ya no se fija** con el scroll: la pelota está a la vista y rueda a medida que el hero sale de pantalla. En escritorio se mantiene el pin y la tarjeta ocupa la segunda columna. Se sacan las 4 tarjetas flotantes con puntos. Solo frontend.

## 2026-11-27 (release de cierre del MVP)
- CMP-004 (en testing): las barras de Comparar son interactivas. Entran animadas al aparecer en pantalla, tienen tooltip (valor, diferencia contra los otros y contra el promedio de la posición) al pasar, tocar o enfocar con Tab, resaltado cruzado de métrica y de jugador, marca del promedio de la posición (RN-015, se pide a la ficha de cada jugador), destaque del "Mejor", resumen en una frase, filtros de la tabla (grupo, "Solo diferencias grandes", "Ocultar métricas sin datos"), interruptor para ocultar un jugador (RN-006 se recalcula con los visibles) y vista Radar. **RN-037 (propuesta)** fija el umbral del 10 %, los grupos y la escala. El percentil contra la posición queda pendiente. Solo frontend: el contrato de API no cambia.
- CMP-005 (en testing): en Comparar se puede cambiar, quitar o sumar un jugador por nombre (BUS-010) sin volver a Buscar, y copiar el link. "Comparar con…" en la ficha y en el panel de detalle, y "Vista rápida" en la barra de selección. Exportar PDF sigue en CMP-002 (R2).
- UI-005 (en testing): tokens de movimiento, esqueletos de carga, pop de la estrella y del check, transición entre pantallas, entrada escalonada de tarjetas y filas. Todo respeta "reducir movimiento".
- UI-006 (en testing): en celular, Comparar con tira de jugadores y barras apiladas, filtros en un panel que sube desde abajo (con "Ver N resultados"), ficha por pestañas (Métricas, Coincidencia, Trayectoria), barra de selección compacta con safe area y áreas táctiles de 44 px. Verificado sin scroll horizontal a 375 px.
- UI-007 (en testing): tour de 3 pasos la primera vez con sesión ("Ver tour" en el menú), barra de progreso Buscar · Elegir · Comparar, "Cómo funciona" en la home, plantillas de búsqueda **(supuesto: los valores los eligió el equipo)**, el "i" con la definición de cada métrica, "Volver a resultados" que conserva filtros y página, y atajos de teclado (`/`, `c`, `?`). El E2E de la demo salta el tour al ingresar.
- Descartado por el equipo: modo oscuro manual, estados de error nuevos, etiquetas de calidad del dato, PWA y medición de uso.

## 2026-11-27
- Link nuevo: la app pasa a https://statsline.onrender.com. Render no deja cambiar el subdominio de un servicio existente, así que se creó un servicio nuevo, `statsline`, con la misma base de Aiven, las mismas variables y el health check en `/api/v1/salud`. Se actualizaron el monitor de UptimeRobot y `URL_PUBLICA`. El secret `RENDER_DEPLOY_HOOK` del repo tiene que pasar al deploy hook del servicio nuevo, y después se da de baja `statsline-4dyy`.
- UI-004 hecho: página pública `/terminos` con los términos y condiciones (incluye los derechos de la Ley 25.326), link a los términos desde el registro, y en el pie de todas las páginas "Términos" y "Escribinos por WhatsApp" con el mensaje ya escrito (PR #46).
- JUG-001 y CMP-001: la interfaz deja de mostrar la temporada de los datos en la ficha, el comparador y el panel de detalle; la API la sigue devolviendo (decisión del equipo, PR #47).
- INF-003 hecho: monitor de UptimeRobot (plan gratis) contra `/api/v1/salud` cada **5 minutos**, con alertas por mail. El plan gratis no tiene 20 minutos, y con 5 Render no se duerme nunca y sigue sin costo.
- AUT-003 en producción: Brevo (plan gratis) con un remitente verificado y una clave restringida a emails transaccionales; `BREVO_API_KEY`, `CORREO_REMITENTE` y `URL_PUBLICA` están cargadas en Render. Se probó el mail de recuperación de punta a punta.
- BUS-005: la pantalla Buscar suma "Guardar perfil de búsqueda" y "Cargar perfil guardado", con el resumen "Perfil guardado: Defensor · 20-27 años · Primera Nacional" debajo de los filtros. Hasta ahora solo existía la API (`GET` y `PUT /perfil-busqueda`). Lo obligatorio lo sigue validando el backend (RN-023): si falta posición, liga o rango de edad, se marca el campo y se muestra su mensaje. Guardar con un perfil ya guardado lo reemplaza y avisa "Reemplaza al anterior: en el MVP hay un solo perfil". Cargarlo reemplaza los filtros de la pantalla (el nombre de BUS-010 no es parte del perfil) y conserva el orden. Solo frontend: el contrato de API no cambia. **Pendiente:** la ficha sigue calculando la coincidencia (RN-012) con los filtros de la URL; si se entra sin filtros no usa el perfil guardado.

## 2026-11-26
- **Cierre del MVP (decisión del equipo, Cilento):** pasan a `hecho` DAT-001 a DAT-004, AUT-001 a AUT-003, BUS-001 a BUS-006, BUS-010, JUG-001, JUG-003, CMP-001, CMP-003, SEG-001, UI-001 a UI-003 e INF-002. Todas están mergeadas, con tests en verde, y desplegadas en https://statsline-4dyy.onrender.com. Las reglas que seguían como propuestas (RN-028, RN-031 a RN-035, `Forward` en RN-019 y el paso 2b de RN-002) quedan como decisión del equipo, sin la validación del PO.
- DAT-003: Sportmonks no manda goles, asistencias ni intercepciones cuando valen 0; si el jugador tiene minutos, se guardan en 0 (RN-031, PR #40). Se re-sincronizaron Primera Nacional y Torneo Federal A antes de que venza la prueba (30/11). Los datos quedan congelados: no se paga Sportmonks ni API-Football.
- INF-002: el job `e2e` entra al CI (PR #33), en paralelo con los otros, y `desplegar` todavía no lo espera. Reemplaza el "pendiente" de la línea del 14/11.
- BUS-004: el presupuesto acepta cualquier monto mayor que 0, sin el rango de EUR 20.000 a 400.000 (RN-003, PR #42).
- BUS-006: el orden por rating solo se puede usar con una liga elegida, porque sin liga se mezclan fuentes (RN-029, PR #43). El orden por % de pases no cambia.
- AUT-003: recuperar la contraseña por mail, con un link de 60 minutos y de un solo uso (RN-036, PR #44), mandado por la API de Brevo. Para que el mail salga en producción hay que cargar `BREVO_API_KEY` y `CORREO_REMITENTE` en Render (`docs/SETUP.md`, sección 2c).
- INF-003 (en testing): monitor de UptimeRobot cada 20 minutos para que Render no se duerma, y la sincronización pasa a correrse solo a mano (PR #41).

## 2026-11-16
- INF-002: test E2E del recorrido de la demo con Playwright (`frontend/e2e/`). Recorre ingresar → filtrar → ficha → comparar → seguimiento con el usuario demo, contra la app levantada en local y el seed fijo `semillas/demo_e2e.py`. Se corre con `npx playwright test` desde `frontend/`; lo que hay que tener levantado está en `SETUP.md`. La contraseña sale de `DEMO_CONTRASENA` y el trace queda apagado para que no aparezca en los reportes. No cambia el código de la app. **Pendiente:** decidir si entra al CI; la propuesta está en el PR.

## 2026-11-14
- BUS-010: búsqueda de jugadores por nombre. Buscar suma el campo "Nombre del jugador", que se aplica solo, queda en la URL y tiene su chip; `GET /jugadores` acepta `nombre` (hasta 60 caracteres) y lo combina con los demás filtros. La comparación sigue RN-035 **(propuesta, pendiente de validar con el PO)**: sin tildes ni mayúsculas, contra `nombre`, `nombre_pila` y `apellido`, y cada palabra escrita tiene que ser el comienzo de una palabra del nombre. No cambia el modelo ni hay migraciones; el índice para esta búsqueda queda anotado como pendiente en la spec.
- UI-003: hero nuevo en la home. Una pelota real rueda de izquierda a derecha por la línea de una cancha mientras se hace scroll, con el hero fijado entre 220 % y 300 % del alto, y a su paso aparecen puntos y tarjetas de datos. Se hace con `gsap` y `@gsap/react`, mueve solo `transform` y `opacity`, y con movimiento reducido (`prefers-reduced-motion`) queda estático y completo. Los chips de ligas pasan a ser informativos (antes cambiaban la maqueta, que se eliminó). Las cifras de las tarjetas son ilustrativas. **Pendiente:** confirmar la licencia y el autor de las dos fotos antes de publicar. Los prototipos de referencia están en `prototipos-landing/`.
- UI-002: Buscar con filtros en vivo (sin botón "Aplicar filtros"), chips de filtros aplicados, tabla ordenable por columna y panel de detalle del jugador sin salir de la lista. En pantallas de menos de 768 px se mantienen las tarjetas. Solo frontend: el contrato de API no cambia. La búsqueda por nombre queda pendiente: necesita spec y cambio de backend.
- UI-001: rebranding aplicado al frontend según la hoja de marca del 29/10/2026. Paleta grafito, papel y oro (los neutros se derivaron de esos tres y los estados de éxito, alerta y error se mantienen, **(supuesto)** pendiente de validar con quien diseñó la marca), logotipo `statsline` con bastas dibujadas, tipografía Archivo y favicon. La mascota queda fuera: todavía no tiene nombre ni set de poses.

## 2026-11-01
- Arreglos en Buscar. BUS-002: la liga que llega por la URL o con "Volver a resultados" se muestra elegida y no se pierde al aplicar otro filtro. BUS-004: el presupuesto se limita al rango de RN-003 (EUR 20.000 a 400.000, de a 5.000) y lo indica; un 422 muestra el mensaje de cada campo en lugar del genérico, sin dejar los resultados viejos a la vista.
- Frontend del MVP implementado: pantallas Inicio, Ingreso, Registro, Buscar, Ficha, Comparación (CMP-001) y Seguimiento, construidas contra `CONTRATO_DE_API.md`. Entregado como PR del frontend a `main` (rama `feature/frontend-mvp`), pendiente de revisión y merge.

## 2026-10-29
- Decisión con el PO: RN-027 aprobada. Cada liga usa la temporada más reciente con al menos 100 jugadores con minutos; el ascenso queda en 2025 hasta que 2026 tenga el plantel cargado, y se pueden mezclar temporadas mostrando la de cada jugador. Implementada en la sincronización (DAT-001).

## 2026-10-28
- INF-001 hecho: monorepo con FastAPI, React y PostgreSQL, CI en GitHub Actions y deploy en Render + Aiven. App publicada en https://statsline-4dyy.onrender.com (`/api/v1/salud` responde ok con la base de Aiven).
- Decisión: la base pasa de MySQL 8 a PostgreSQL 16 (ADR-0010, que reemplaza el motor de ADR-0002). En producción, Aiven for PostgreSQL. La migración `0001` se regeneró para PostgreSQL antes de aplicarse en una base compartida.

## 2026-10-27
- Decisión: el deploy pasa de Railway a Render + Aiven + GitHub Actions, todo gratis (ADR-0009 aceptada, ADR-0006 reemplazada).
- Cambio de nombre del producto: ScoutIAndo pasa a llamarse StatsLine. El repo `tiagomarin1/proyecto-statsline` es un monorepo (`/backend`, `/frontend`, `/docs`).
- Documentación inicial del repo: visión, glosario, modelo canónico, arquitectura, ADR 0001-0008, reglas RN-001 a RN-026, catálogo, specs del MVP v1, contrato de API e integraciones.
- Decisiones: alcance de datos = API-Football; valor de mercado de transfermarkt-datasets en EUR; Score fuera del v1; 4 posiciones; filtros tácticos pases, duelos, recuperaciones y minutos; registro con los campos del prototipo; deploy en Railway.
