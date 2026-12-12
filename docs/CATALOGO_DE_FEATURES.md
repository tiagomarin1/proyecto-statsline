# CATALOGO_DE_FEATURES.md

Índice maestro de features. El ID no cambia aunque cambie la prioridad.

- **Estados:** `borrador` → `spec-aprobada` → `en desarrollo` → `en testing` → `hecho`.
- **Prioridad:** P0 bloquea la demo; P1 es MVP pero no bloquea; R2 y R3 son releases siguientes.
- **"Vence"** es la fecha de la tarjeta de Trello, en hora de Argentina.

**Cierre del MVP (26/11/2026):** todas las features del MVP pasan a `hecho` por decisión del equipo (Cilento), con los tests en verde, el E2E de la demo en el CI y todo desplegado en producción. Las reglas que seguían como propuestas quedan como decisión del equipo, sin esperar la validación del PO (ver `REGLAS_DE_NEGOCIO.md`). Las specs se escribieron con IA a partir de las historias de Trello, el prototipo y las reglas cerradas el 27/10.

## Orden sugerido de implementación

```
INF-001 → DAT-001 → DAT-002 → AUT-001 → AUT-002 → BUS-001..004 → BUS-006 → JUG-001 → CMP-001 → BUS-005 → SEG-001
```

## MVP v1 — Demo Day 9/11

### Módulo: Infraestructura

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| INF-001 | Repo, stack, entorno y deploy | hecho | P0 | 27/10 | Cilento + Marin | specs/infraestructura/INF-001.md |
| INF-002 | Test E2E del recorrido de la demo (Playwright) | hecho | P1 | — (nueva) | Cilento | specs/infraestructura/INF-002.md |
| INF-003 | App despierta con un monitor externo y datos congelados | hecho | P1 | — (nueva) | Cilento | specs/infraestructura/INF-003.md |

### Módulo: Datos

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| DAT-001 | Sincronizar jugadores desde API-Football | hecho | P0 | 29/10 | Cilento + Marin | specs/datos/DAT-001.md |
| DAT-002 | Importar valores de mercado de transfermarkt-datasets | hecho | P0 | — (nueva) | Cilento + Marin | specs/datos/DAT-002.md |
| DAT-003 | Sincronizar jugadores del ascenso desde Sportmonks | hecho | P1 | — (nueva) | — | specs/datos/DAT-003.md |
| DAT-004 | Sincronizar la trayectoria de los jugadores desde API-Football | hecho | P1 | — (nueva) | — | specs/datos/DAT-004.md |

### Módulo: Autenticación

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| AUT-001 | Registrarse en la plataforma | hecho | P0 | 6/11 | — | specs/autenticacion/AUT-001.md |
| AUT-002 | Iniciar y cerrar sesión | hecho | P0 | 6/11 | Cilento + Garrido | specs/autenticacion/AUT-002.md |
| AUT-003 | Recuperar la contraseña por mail | hecho | P1 | — | Cilento | specs/autenticacion/AUT-003.md |

### Módulo: Búsqueda

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| BUS-001 | Filtrar por posición y edad | hecho | P0 | 2/11 | — | specs/busqueda/BUS-001.md |
| BUS-002 | Filtrar por liga o competición | hecho | P0 | 2/11 | Garrido + Cilento | specs/busqueda/BUS-002.md |
| BUS-003 | Filtrar por métricas tácticas | hecho | P0 | 3/11 | Cilento + Garrido | specs/busqueda/BUS-003.md |
| BUS-004 | Filtrar por presupuesto | hecho | P0 | 3/11 | Marin + Garrido | specs/busqueda/BUS-004.md |
| BUS-005 | Crear, guardar y cargar el perfil de búsqueda | hecho (pantalla agregada el 27/11) | P1 | — | — | specs/busqueda/BUS-005.md |
| BUS-006 | Resultados: orden, paginado, sin resultados y selección | hecho | P0 | — (nueva) | — | specs/busqueda/BUS-006.md |
| BUS-010 | Buscar jugadores por nombre | hecho | P1 | — (nueva) | — | specs/busqueda/BUS-010.md |
| BUS-011 | Destacados arriba de los resultados (RN-050, propuesta) | en testing | P1 | — (nueva) | — | specs/busqueda/BUS-011.md |

### Módulo: Jugador

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| JUG-001 | Ver ficha individual de un jugador | hecho | P0 | 4/11 | Garrido + Marin | specs/jugador/JUG-001.md |
| JUG-003 | Ver la trayectoria del jugador en su ficha | hecho | P1 | — (nueva) | — | specs/jugador/JUG-003.md |

### Módulo: Comparación

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| CMP-001 | Comparar 2 o 3 candidatos | hecho | P0 | 5/11 | Garrido + Cilento | specs/comparacion/CMP-001.md |
| CMP-003 | Avisar al comparar jugadores de fuentes distintas | hecho | P1 | — (nueva) | — | specs/comparacion/CMP-003.md |

### Módulo: Seguimiento

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| SEG-001 | Lista de seguimiento | hecho | P1 | — | — | specs/seguimiento/SEG-001.md |
| SEG-003 | Notas, estado (RN-055), quién lo acercó y video de cada jugador seguido | en testing | P1 | — (nueva) | — | specs/seguimiento/SEG-003.md |

### Módulo: Interfaz

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| UI-001 | Rebranding: paleta, logotipo, tipografía y favicon | hecho | P1 | — (nueva) | — | — (sin spec; la fuente es la hoja de marca del 29/10) |
| UI-002 | Buscar con filtros en vivo, tabla ordenable y panel de detalle | hecho | P1 | — (nueva) | — | specs/interfaz/UI-002.md |
| UI-003 | Hero de la home con la pelota que recorre la línea | hecho | P1 | — (nueva) | — | specs/interfaz/UI-003.md |
| UI-004 | Términos y condiciones y canal de contacto por WhatsApp | hecho | P1 | — (nueva) | — | specs/interfaz/UI-004.md |

### Release de cierre del MVP (27/11/2026, pedido del equipo)

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| CMP-004 | Barras de comparación interactivas | en testing | P1 | — (nueva) | — | specs/comparacion/CMP-004.md |
| CMP-005 | Comparar más rápido: cambiar jugador, vista rápida, copiar link | en testing | P1 | — (nueva) | — | specs/comparacion/CMP-005.md |
| UI-005 | Microanimaciones y movimiento coherente | en testing | P1 | — (nueva) | — | specs/interfaz/UI-005.md |
| UI-006 | Responsive en celular | en testing | P1 | — (nueva) | — | specs/interfaz/UI-006.md |
| UI-007 | Guía para el usuario nuevo: tour, progreso del flujo, plantillas, glosario, atajos | en testing | P1 | — (nueva) | — | specs/interfaz/UI-007.md |
| UI-008 | Navegación móvil: barra flotante y menú hamburguesa (escritorio y etiquetas en UI-012) | en testing | P1 | — (nueva) | — | specs/interfaz/UI-008.md |
| UI-009 | Buscar en dos pasos: filtros y resultados | en testing | P1 | — (nueva) | — | specs/interfaz/UI-009.md |
| UI-010 | Tarjeta de jugador y ficha rediseñadas | en testing | P1 | — (nueva) | — | specs/interfaz/UI-010.md |
| CMP-006 | Comparación en columnas (las métricas pasan a filas apiladas con CMP-007) | en testing | P1 | — (nueva) | — | specs/comparacion/CMP-006.md |

### Segunda tanda de mejoras (27/11/2026, pedido del equipo)

| ID | Feature | Estado | Prioridad | Vence | Responsables | Spec |
|---|---|---|---|---|---|---|
| JUG-004 | Nombre y apellido completos en todo el sistema | en testing | P1 | — (nueva) | — | specs/jugador/JUG-004.md |
| JUG-006 | Foto del jugador en las tarjetas (guardada o del CDN de API-Football; falta confirmar licencias de imágenes) | en testing | P1 | — (nueva) | — | specs/jugador/JUG-006.md |
| JUG-007 | Percentiles con color en la tarjeta y la ficha (RN-051) | en testing | P1 | — (nueva) | — | specs/jugador/JUG-007.md |
| JUG-008 | Métricas de la tarjeta según la posición (RN-053) | en testing | P1 | — (nueva) | — | specs/jugador/JUG-008.md |
| JUG-009 | PDF de la ficha para la comisión | en testing | P1 | — (nueva) | — | specs/jugador/JUG-009.md |
| UI-013 | Tipografía: Archivo extendido en títulos y cifras | en testing | P1 | — (nueva) | — | specs/interfaz/UI-013.md |
| UI-012 | Navegación: etiquetas, barra de escritorio flotante y nombre del usuario con mayúscula inicial | en testing | P1 | — (nueva) | — | specs/interfaz/UI-012.md |
| UI-011 | Hero más grande, animación de entrada y "Cómo funciona" animado | en testing | P1 | — (nueva) | — | specs/interfaz/UI-011.md |
| UI-014 | Home: "Por qué StatsLine" con mini demos y "Cómo funciona" como demo guiada | en testing | P1 | — (nueva) | — | specs/interfaz/UI-014.md |
| UI-015 | Lista de opciones propia en los desplegables (bordes redondeados) | en testing | P1 | — (nueva) | — | specs/interfaz/UI-015.md |
| UI-016 | Pulido de Buscar: paso actual, tarjetas alineadas, motivo de cada destacado | en testing | P1 | — (nueva) | — | specs/interfaz/UI-016.md |
| UI-017 | "Ordenar por" en una línea, botón dorado al pasar el mouse, recuperaciones con un decimal | en testing | P1 | — (nueva) | — | specs/interfaz/UI-017.md |
| UI-018 | Tema oscuro más legible: capas, contraste de textos secundarios y fotos atenuadas | en testing | P1 | — (nueva) | — | specs/interfaz/UI-018.md |
| UI-019 | Panel lateral del jugador en Buscar, con fortalezas y debilidad (RN-052, propuesta) | en testing | P1 | — (nueva) | — | specs/interfaz/UI-019.md |
| UI-020 | Tanda de revisión: panel con promedios, ficha sin repetir, comparador con "Líder", barra opaca | en testing | P1 | — (nueva) | — | specs/interfaz/UI-020.md |
| UI-021 | Buscar carga rápido (percentiles una vez por pedido), tarjetas de espera y pie sin "Equipo 04" | en testing | P1 | — (nueva) | — | specs/interfaz/UI-021.md |
| UI-022 | La espera de Buscar usa el esqueleto de UI-005 y avisa si tarda | en testing | P1 | — (nueva) | — | specs/interfaz/UI-022.md |
| UI-023 | Buscar con destacados del ascenso desde el inicio (RN-054, propuesta), tarjetas de a dos en celular, sin huérfanas en tablet, nombre que abre la vista rápida | en testing | P1 | — (nueva) | — | specs/interfaz/UI-023.md |
| UI-024 | Destacados del ascenso en un solo pedido, guardados unos minutos en el servidor | en testing | P1 | — (nueva) | — | specs/interfaz/UI-024.md |
| UI-025 | Temporada y cobertura a la vista en tarjeta, ficha, PDF y portada | en testing | P1 | — (nueva) | — | specs/interfaz/UI-025.md |
| CMP-007 | Comparación en filas apiladas y resumen final | en testing | P1 | — (nueva) | — | specs/comparacion/CMP-007.md |
| CMP-002 | Exportar la comparación en PDF (pasa de R2 al MVP) | en testing | P1 | — | — | specs/comparacion/CMP-002.md |

El ajuste de los chips de filtros (más chicos, con área de toque de 24 px) es parte de UI-009 y no lleva ID nuevo.

### Mapeo con las tarjetas de Trello

| Tarjeta de Trello | ID |
|---|---|
| Definir repo, stack y entorno de desarrollo | INF-001 |
| Sincronizar datos de jugadores desde API-Football | DAT-001 |
| Registrarse en la plataforma | AUT-001 |
| Iniciar sesión en la plataforma | AUT-002 |
| Filtrar jugadores por posición y edad | BUS-001 |
| Filtrar jugadores por liga o competición | BUS-002 |
| Filtrar jugadores por características tácticas | BUS-003 |
| Filtrar jugadores por presupuesto del club | BUS-004 |
| Crear perfil de búsqueda + Guardar perfil de búsqueda | BUS-005 |
| Ver ficha individual de un jugador | JUG-001 |
| Comparar directamente dos o más candidatos | CMP-001 |
| Guardar jugadores en una lista de seguimiento | SEG-001 |
| Unificar las métricas del MVP | Resuelta con RN-001 (27/10) |
| Definir el Score del jugador | Resuelta con RN-010: sale del v1 (27/10) |

## R2 — después del MVP

| ID | Feature | Estado | Nota |
|---|---|---|---|
| BUS-007 | Score del jugador (0-100) | borrador | RN-010 y RN-011 |
| BUS-008 | Múltiples perfiles de búsqueda | borrador | |
| JUG-002 | Buscar jugadores similares a uno dado | borrador | RN-013 |
| SEG-002 | Compartir la lista de seguimiento | borrador | |
| AUT-004 | Ingresar con Google u otras redes | borrador | |
| BUS-009 | Montos en pesos argentinos | borrador | RN-004 |

## R3 e ideas futuras (sin ID)

- **R3:**
  - historial de búsquedas;
  - historial de comparaciones;
  - alertas de jugadores nuevos que cumplen el perfil;
  - perfiles de equipo con roles y permisos;
  - notas colaborativas;
  - registrar el presupuesto del club;
  - cruzar rendimiento con presupuesto en la comparación;
  - panel principal con resumen;
  - datos del club.
- **Ideas futuras:**
  - onboarding guiado;
  - contacto con soporte;
  - validación retrospectiva contra transferencias pasadas;
  - app mobile nativa;
  - multi-idioma.
