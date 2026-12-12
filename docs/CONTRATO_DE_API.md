# CONTRATO_DE_API.md

Diseño intencional de la API. FastAPI genera `/docs` a partir del código; este archivo dice cómo **tiene que** quedar.

**Convenciones generales:**

- **Base:** `/api/v1`.
- **Formato:** JSON en `snake_case` y en español.
- **Autenticación:** cookie `sesion` (ADR-0005). Los endpoints marcados 🔒 responden 401 sin sesión.
- **Formato de error:** `{"detalle": "mensaje para el usuario", "codigo": "codigo_maquina"}`.
- **Validación:** los errores de validación de Pydantic devuelven 422 con `codigo: "validacion"` y `errores: [{campo, mensaje}]`. El `mensaje` va en español. `campo` es el nombre del campo (`edad_max`, `jugador_ids.0`). Un error de todo el pedido se marca en `"cuerpo"` (un JSON roto, un cuerpo que no es un objeto) o en `"consulta"` (una regla de todos los parámetros de la URL).
- **Dato no disponible:** se devuelve `null`, nunca `0`.

## Tipos comunes

```jsonc
// JugadorResumen (filas de resultados, lista de seguimiento)
{
  "id": 1,
  "nombre": "N. Ferreyra",               // nombre para mostrar de la fuente, a veces abreviado
  "nombre_completo": "Nahuel Ferreyra",  // JUG-004, RN-038. Nunca null: lo que muestra la interfaz
  "foto_url": "https://media.api-sports.io/football/players/1881.png",  // JUG-006. Guardada o, si no, CDN de API-Football por id. null = sin foto
  "posicion": "defensor",               // RN-019, puede ser null
  "edad": 23,                           // RN-009, puede ser null
  "equipo": "Deportivo Norte",
  "liga": { "id": 2, "nombre": "Primera Nacional", "cobertura": "completa" },
  "temporada": 2026,
  "minutos_jugados": 2410,
  "partidos_jugados": 28,               // JUG-008: para las métricas de la tarjeta según la posición (RN-053)
  "goles": 1,                           // JUG-008, null = dato no disponible
  "asistencias": 4,                     // JUG-008, null = dato no disponible
  "pases_precision_pct": 87.0,          // null = dato no disponible
  "duelos_ganados_pct": 61.0,
  "recuperaciones_por_partido": 1.9,
  "rating": 7.12,
  "valor_mercado_eur": 85000,           // null = costo no disponible
  "en_seguimiento": true,
  "percentiles": { "pases_precision_pct": 62, "duelos_ganados_pct": 90, "recuperaciones_por_partido": 40, "rating": 77 }
                                        // JUG-007, RN-051: 0 a 100 entre su liga y posición; null = no comparable
}

// Metricas (ficha y comparador). Siempre se devuelven todas las claves.
{
  "partidos_jugados": 28, "minutos_jugados": 2410, "goles": 1, "asistencias": 4,
  "pases_precision_pct": 87.0, "duelos_ganados_pct": 61.0,
  "recuperaciones_por_partido": 1.9, "rating": 7.12
}
```

---

## Autenticación

| Método | Ruta | Auth | Request | 2xx | Errores |
|---|---|---|---|---|---|
| POST | `/auth/registro` | — | `{nombre, email, rol, club, contrasena, acepta_terminos}` | 201 `Usuario` + cookie | 409 `email_registrado`, 422 `validacion` |
| POST | `/auth/ingreso` | — | `{email, contrasena}` | 200 `Usuario` + cookie | 401 `credenciales_invalidas` ("Correo o contraseña incorrectos.") |
| POST | `/auth/salida` | 🔒 | — | 204, borra la cookie | — |
| GET | `/auth/yo` | 🔒 | — | 200 `Usuario` | 401 `sin_sesion` |
| POST | `/auth/recuperacion` | — | `{email}` | 202 `{detalle}`, igual tenga cuenta o no (RN-036). El mail sale después de responder | — |
| POST | `/auth/recuperacion/confirmar` | — | `{token, contrasena}` | 200 `Usuario` + cookie | 400 `token_invalido` ("El link no es válido o ya venció. Pedí uno nuevo."), 422 `validacion` |

`Usuario` = `{id, nombre, email, rol, club}`. Nunca se devuelve el hash.

## Ligas

| Método | Ruta | Auth | 2xx |
|---|---|---|---|
| GET | `/ligas` | 🔒 | 200 `[{id, nombre, cobertura, temporada_actual}]`, ordenado por `orden` |

## Jugadores (búsqueda)

`GET /jugadores` 🔒

**Query params:** todos son opcionales; un param vacío u omitido significa "sin filtro". Rangos en RN-024.

| Param | Tipo | Regla |
|---|---|---|
| `posicion` | enum Posicion | BUS-001 |
| `edad_min`, `edad_max` | int | BUS-001, RN-009 |
| `liga_id` | int | BUS-002 |
| `pases_min`, `duelos_min`, `recuperaciones_min`, `minutos_min` | número | BUS-003, RN-008 |
| `presupuesto_max_eur` | int, mayor que 0 (hasta 1.000.000.000) | BUS-004, RN-003, RN-005 |
| `nombre` | texto, hasta 60 caracteres | BUS-010, RN-035 **(propuesta)**. Parte del nombre del jugador. Se manda tal como se escribió: el backend lo normaliza |
| `orden` | `minutos` \| `valor` \| `edad` \| `pases` \| `rating` | RN-021, por defecto `minutos`. `rating` exige `liga_id` (RN-029): sin liga devuelve 422 con `orden` en `errores` |
| `pagina` | int ≥ 1 | Por defecto 1 |
| `tamano` | int | Por defecto 6, máximo 50 |

**Respuesta 200:**

```jsonc
{
  "resultados": [JugadorResumen],
  "total": 14,
  "pagina": 1,
  "tamano": 6,
  "excluidos_por_dato_faltante": 3,   // RN-008
  "excluidos_sin_valor": 5,           // RN-005, 0 si no hay presupuesto
  "liga_sin_datos": false,            // BUS-002, true si la liga tiene cobertura sin_datos
  "sugerencia": null                  // RN-016, solo si total == 0: {"filtro": "presupuesto_max_eur", "etiqueta": "el presupuesto", "cantidad": 7}
}
```

**Errores:**

- 422 `validacion`: valores fuera de rango, `edad_min > edad_max` o un `nombre` de más de 60 caracteres.
- 404 `liga_inexistente`.

## Destacados del ascenso (UI-024)

```
GET /api/v1/jugadores/destacados/ascenso        (requiere sesión)
→ 200 JugadorResumen[]
```

- RN-054: de cada liga del ascenso con datos (todas menos la Liga Profesional y las `sin_datos`), en el orden del selector, los 3 de mayor rating con al menos 900 minutos.
- Va sin filtros. El servidor guarda el resultado 10 minutos en memoria; `en_seguimiento` se calcula para cada usuario en cada pedido.

## Jugador (ficha)

`GET /jugadores/{id}` 🔒

**Query params opcionales:** los mismos filtros de la búsqueda. Se usan para calcular la coincidencia (RN-012). El frontend manda el perfil guardado o, si no hay, los filtros actuales. `nombre` (BUS-010) se acepta y se ignora: no es un criterio de la coincidencia.

**Respuesta 200:**

```jsonc
{
  "id": 1, "nombre": "N. Ferreyra", "nombre_completo": "Nahuel Ferreyra",   // JUG-004, RN-038
  "foto_url": "https://media.api-sports.io/football/players/1881.png",       // JUG-006. null = sin foto
  "posicion": "defensor", "edad": 23,
  "fecha_nacimiento": "2003-04-12", "nacionalidad": "Argentina",
  "equipo": "Deportivo Norte",
  "liga": { "id": 2, "nombre": "Primera Nacional", "cobertura": "completa" },
  "temporada": 2026,
  "metricas": Metricas,
  "promedios_posicion": Metricas,          // RN-015, null donde nadie tiene el dato
  "valor_mercado": { "eur": 85000, "fecha": "2026-07-06", "fuente": "Transfermarkt" },  // o null
  "en_seguimiento": false,
  "coincidencia": {                         // null si no se mandaron filtros
    "cumple": 3, "total": 4,
    "criterios": [{ "criterio": "posicion", "estado": "cumple", "texto": "Juega de Defensor" }, ...]
  },
  "trayectoria": [                          // JUG-003, RN-032. null si nunca se sincronizó (RN-008)
    { "club": "Deportivo Merlo", "actual": true, "tramos": [{ "desde": 2024, "hasta": 2025 }] },
    { "club": "Chacarita Juniors", "actual": false, "tramos": [{ "desde": 2016, "hasta": 2017 }, { "desde": 2008, "hasta": 2008 }] }
  ]                                         // el club actual va primero; tramos vacíos = sin año
}
```

**Errores:** 404 `jugador_inexistente`.

## Comparaciones

`POST /comparaciones` 🔒. **No guarda nada**: el historial es R3. Exportar la comparación en PDF (CMP-002) no tiene endpoint: el PDF se arma en el navegador con esta respuesta.

**Request:** `{"jugador_ids": [1, 2, 3]}`.

**Respuesta 200:**

```jsonc
{
  "jugadores": [{ "id", "nombre", "nombre_completo", "foto_url", "posicion", "edad", "equipo", "liga", "temporada", "valor_mercado_eur" }],
                                              // nombre_completo: JUG-004, RN-038
  "filas": [
    { "metrica": "pases_precision_pct", "etiqueta": "% pases completados",
      "valores": [87.0, 83.0, 87.0],          // mismo orden que jugadores, null = no disponible
      "mejor": [1, 3], "peor": [2] }           // IDs, RN-006
  ],
  "metricas_ganadas": { "1": 4, "2": 1, "3": 3 },
  "diferencia_valor_eur": 55000,              // null si menos de 2 tienen valor. Desde el 27/11/2026
  "mas_barato_id": 1,                         // la interfaz no los muestra (RN-006, CMP-007). null si nadie tiene valor
  "aviso_fuentes": "El rating y los porcentajes vienen de fuentes distintas y no son directamente comparables."
                                              // CMP-003, RN-029. null si todos salen de la misma fuente
}
```

**Errores:**

- 400 `cantidad_invalida`: "Se pueden comparar entre 2 y 3 jugadores". También para IDs repetidos.
- 404 `jugador_inexistente`.

## Perfil de búsqueda

| Método | Ruta | Auth | Request | 2xx | Errores |
|---|---|---|---|---|---|
| GET | `/perfil-busqueda` | 🔒 | — | 200 `PerfilBusqueda` | 404 `sin_perfil` |
| PUT | `/perfil-busqueda` | 🔒 | `PerfilBusqueda` (sin id) | 200, crea o reemplaza (RN-023) | 422 `validacion` (falta posición, liga o edad) |

`PerfilBusqueda` = `{posicion, liga_id, edad_min, edad_max, presupuesto_max_eur, pases_min, duelos_min, recuperaciones_min, minutos_min}`.

## Lista de seguimiento

| Método | Ruta | Auth | Request | 2xx | Errores |
|---|---|---|---|---|---|
| GET | `/seguimiento` | 🔒 | — | 200 `[JugadorSeguido]`, del más reciente al más viejo: el `JugadorResumen` más `seguimiento` (SEG-003) | — |
| PATCH | `/seguimiento/{jugador_id}` | 🔒 | cualquiera de `{estado, origen, notas, video_url}` (SEG-003, RN-055). Texto vacío = `null` | 200 `DatosSeguimiento` | 404 `no_en_seguimiento`, 422 `validacion` (estado desconocido, `origen` de más de 120, `notas` de más de 2.000, `video_url` que no empieza con `http://` o `https://` o de más de 500) |
| POST | `/seguimiento` | 🔒 | `{jugador_id}` | 201 si se agregó, 200 si ya estaba (idempotente). Cuerpo: `{jugador_id, aviso}`, con el aviso de RN-026 | 404 `jugador_inexistente`, 422 `validacion` |
| DELETE | `/seguimiento/{jugador_id}` | 🔒 | — | 204 (idempotente). Borra también lo anotado (SEG-003) | — |

```
// DatosSeguimiento (SEG-003). También va en la ficha (`GET /jugadores/{id}`) como `seguimiento`: null si no está en mi lista
{
  "estado": "ofrecido_por_representante",   // RN-055: seguido | visto_en_vivo | ofrecido_por_representante | descartado
  "origen": "Representante Pérez",          // null si vacío
  "notas": "Pierde duelos aéreos.",         // null si vacío
  "video_url": "https://youtu.be/abc",      // null si vacío
  "actualizado_en": "2026-12-12T18:30:00"   // null si nunca se editó
}
```

## Salud

`GET /salud` (sin auth). Devuelve 200 `{"estado": "ok", "base_de_datos": "ok"}`. Si la base no responde, devuelve 503 `{"estado": "error", "base_de_datos": "error"}`. Lo usa Render como healthcheck.
