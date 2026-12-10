# Resultados del bloque A (sin claves) — 10/12/2026

Etiquetas: **medido** (lo probé con datos reales en esta investigación), **documentado** (leído en la página del proveedor), **sin confirmar**.

## INV-04 — Contrato en transfermarkt-datasets (medido)

Descargué `players`, `clubs`, `competitions`, `player_valuations` y `transfers` del dataset (corte: 6/7/2026, actualizaciones pausadas).

| Dato | Resultado |
|---|---|
| Ligas argentinas incluidas | **Solo la Liga Profesional** (código `ARG1`, 32 clubes, 1.261 jugadores). No hay ascenso. |
| Campo de fin de contrato | **Existe**: `contract_expiration_date`. El README no lo menciona, pero la columna está. |
| Cobertura de contrato en la Liga Profesional | 1.168 de 1.261 jugadores (**92,6 %**) |
| Rango de fechas | 31/5/2026 al 31/12/2030 |
| Contratos ya vencidos al corte (antes del 6/7/2026) | 16 |
| Cobertura de valor de mercado | 73 % (el equipo midió 72 % con otra base: coherente) |
| Campo `agent_name` (representante) | 846 de 1.261 jugadores (67 %) |
| Tabla de lesiones | **No existe** (las 12 tablas del README no la incluyen) |

Conclusiones:
- La alerta de contrato por vencer es viable **hoy en la Liga Profesional** con datos que ya tenemos. En el ascenso, no hay nada.
- El dato está congelado en julio: los pases posteriores no figuran. Para alertas reales hay que refrescarlo con Sportmonks o TheStatsAPI (INV-01 y INV-03).
- Persiste el riesgo de ADR-0004: la licencia CC0 no limpia los derechos de Transfermarkt sobre el contenido.
- El campo `agent_name` sirve para armar la lista de agencias de INV-12 (ver `INV_12_13_REPRESENTANTES_Y_MARCAS.md`).

## INV-08 — Boletines de la AFA (medido el 10/12/2026, 7 boletines)

Se bajaron 11 PDF públicos de `assets1.afa.com.ar` y se extrajo el texto con `pdftotext`. De esos, **7 son boletines de sanciones**: 3 del Tribunal de Disciplina (n.º 6768 del 8/10/2025, 6777 del 23/10/2025, 6877 del 16/4/2026) y 4 del Tribunal del Interior (n.º 69/25, 82/25, 03/26 y 10/26). Los otros 4 son un indulto, un comunicado, un fallo de apelaciones de futsal y el Código Disciplinario. El criterio del informe (20 boletines) sigue abierto: la medición cubre 7 de 20, entre octubre de 2025 y abril de 2026.

| Hallazgo | Detalle |
|---|---|
| Los PDF tienen texto | Se extrae sin OCR |
| Tribunal de Disciplina (narrativo) | Frases del tipo «Se suspende por dos partidos al jugador X, del Club Y». Con una expresión regular simple se obtuvo **jugador + club en 98–99 % de las sanciones a jugadores**: 157 de 158 (n.º 6768), 156 de 158 (n.º 6777) y 179 de 181 (n.º 6877) |
| Peso de los jugadores | Los jugadores son entre 72 y 77 % de las sanciones (218 a 235 por boletín); el resto es cuerpo técnico, delegados y multas a clubes. La cifra «69 %» de la medición anterior mezclaba ambos tipos |
| Tribunal del Interior (Federal A, regionales) | Boletines mucho más chicos y de **otro formato**: la mayoría es de recursos y reconsideraciones, con el DNI del jugador. La tabla `JUGADOR / LIGA / SANCION / ART` tiene 3 a 8 filas por boletín; en el n.º 69/25 **no trae club** y en el 03/26 los clubes vienen abreviados y cortados en dos líneas («G. ANTONIO FRANCO»). El n.º 10/26 no tiene tabla |
| Cobertura por categoría | Los boletines 6768 y 6877 traen secciones de Primera L.P.F., Proyección, Primera Nacional, Primera B, Tercera B, Primera C y Tercera C. **No hay sección de Primera D** en ninguno de los 3 del Tribunal de Disciplina; queda sin confirmar si no hay sanciones o se publican en otro lado |
| Ruido a descartar | Futsal, fútbol femenino, juveniles, infantil y playa son entre 55 y 70 % de las sanciones de cada boletín |
| Publicación | Hay boletines hasta el n.º 6950 (22/9/2026). No se encontró un índice navegable: `afa.com.ar/es/pages/boletines` devolvió 404 y los PDF solo aparecen por buscador. Las rutas de los archivos no siguen un patrón (`/2025/MARU/…`, `/2026/Lau/…`, `/2026/BOLETINES/…`) |
| Cruce de nombres | El boletín usa nombre completo («Faustino Messina»); las APIs usan nombres cortos. Hace falta cruzar por club y nombre aproximado. Los clubes también varían («Racing Club», «Club Atlético de Rafaela») |
| Menores | Aparecen sanciones a menores (por ejemplo alcanzapelotas); hay que excluirlas. Los boletines del Interior publican el DNI: no debe guardarse |
| Autenticidad | La Nación reportó una disputa por la fecha de creación del PDF del boletín 6625. Conviene validar contra la fuente oficial |
| Contacto que figura en los boletines | `tribunaldisciplina@afa.org.ar` (Tribunal de Disciplina) y `tribunaldisciplinacf@afa.org.ar` (Tribunal del Interior) |

Conclusión: la disciplina oficial (sanciones por jugador) de **Liga Profesional hasta Primera C es automatizable** con cruce de nombres. **Federal A queda mal cubierto** (tabla chica, sin club en algunos boletines). **Primera D sigue sin dato**. Falta el permiso de uso comercial de la AFA (INV-06/INV-07). Como no existe un listado de boletines, el proceso real necesitaría un rastreador que avance por número de boletín, o pedirle a la AFA un acceso ordenado.

## Sportmonks: respuesta escrita sobre uso comercial (mail del 15/11/2026, ticket Sportmonks-115427)

El equipo escribió el 14/11 al soporte de Sportmonks y recibió respuesta el 15/11 (firma: Kim). Lo que confirmó, **para el plan Básico**:

| Pregunta | Respuesta de Sportmonks |
|---|---|
| Mostrar estadísticas en un producto web comercial | **Sí**, dentro de la propia plataforma, siempre que no se revenda ni se redistribuya el feed sin procesar (según sus términos de servicio). **No exige atribución** |
| Guardar los datos en una base propia y actualizar a diario | **Sí** |
| Ligas y límites del plan Básico | 5 ligas y **2.000 pedidos por entidad por hora**. Figuran en su cobertura: Primera Nacional, Torneo Federal A, Primera B Metropolitana, Primera C y **Primera D Metropolitana** |
| Prueba de 14 días | Mismas ligas y mismo límite que el plan. El complemento de Datos Históricos **no tiene prueba** (pago único adelantado) |
| Historial de transferencias en ligas bajas | **No garantizado**: la exhaustividad varía, sobre todo en las ligas inferiores |

Advertencias de Sportmonks: la profundidad cambia mucho entre ligas, y las estadísticas detalladas (pases, duelos, intercepciones) no están en todas.

Alcance de esta confirmación: es una **respuesta de soporte por mail, no un contrato firmado**, y se refiere al plan Básico (la prueba fue cancelada después, ver más abajo). Corrige la nota anterior de este documento que daba el permiso de uso comercial como pendiente para Sportmonks. **Primera D**: figura en la cobertura declarada, pero su profundidad quedó **sin medir** (se midieron Liga Profesional, Primera Nacional, Federal A, B Metro y C).

## Pedidos enviados (confirmado por el equipo el 10/12/2026)

- **TheStatsAPI:** mail a `support@thestatsapi.com` pidiendo más cupo de prueba y consultando la licencia. Sin respuesta todavía.
- **Goalserve:** formulario de prueba gratuita enviado. Sin respuesta todavía.
- Con la respuesta de cada uno, medir con un tope de pedidos igual al cupo real (ver `tsa/medir.py`, hoy con tope de 700 que hay que bajar).

## iSports API — lectura de páginas públicas (10/12/2026, sin cuenta ni pedidos)

Se leyeron las páginas públicas de `isportsapi.com` (FAQ, productos, documentación, términos). **No se creó cuenta ni se hizo ningún pedido**: todo es **documentado, no medido**.

| Tema | Lo que dice el sitio |
|---|---|
| Prueba | 15 días, sin tarjeta, **200 pedidos por día por deporte** (se renueva cada día, a diferencia de TheStatsAPI); datos en vivo con 2 minutos de demora; una prueba por deporte y por cuenta. Prórroga «caso por caso» por soporte |
| Cobertura | «2.000+ ligas y copas, 140+ países». La lista de países y ligas se obtiene con un pedido a la API: **no se puede ver Argentina por categoría sin cuenta**. En la home figura «Argentine Division 1» y el ejemplo de la documentación incluye a un jugador argentino |
| Precios (lista, USD) | Live Data (incluye perfil de jugador con `contractEndDate`, lesiones y suspensiones): **449/mes**, 1.199/trimestre, 3.999/año. Stats (estadísticas por jugador y partido): **299/mes**. Los dos juntos: **748/mes**, por encima del tope de USD 500 a 600. Hay «plan a medida» por ligas elegidas, sin precio publicado |
| Lesiones | El endpoint trae solo lesionados y suspendidos de **las 8 horas anteriores y los 3 días siguientes**, con `reason`, sin fecha de inicio, sin regreso esperado, sin partidos perdidos y sin historial. No sirve para el pedido del equipo (tipo, inicio, fin, partidos perdidos) |
| Contrato | El perfil de jugador declara `contractEndDate`. Cobertura por liga: sin medir |
| Estadísticas de jugador | Declara totales de temporada y por partido (tiros, pases, entradas, xG, duelos). Cobertura por liga: sin medir |
| Términos | Las condiciones no hablan de almacenamiento, reventa ni uso en una plataforma comercial: **hay que preguntarlo por escrito** (tickets de soporte). Pagos finales, sin reembolso |

Conclusión: **no vale gastar la prueba todavía**. Sus lesiones son más pobres que las de Sportmonks y TheStatsAPI, y el precio de lista para lo que haría falta supera el tope. Podría servir si la prueba de 15 días (renovable por día) permite medir contrato y rendimiento en Primera Nacional, Federal A y B Metro; eso **sí tiene sentido probarlo** cuando haya un integrante con cuenta propia libre de pruebas, con una sola cuenta y una sola prueba (regla vigente).

## Términos de API-Football (sin confirmar)

- La página `api-football.com/terms` devolvió **403** también desde esta sesión. No lo salteé.
- Un resultado de búsqueda la resume así: los datos vienen de socios y **la reventa a terceros está prohibida**. No dice nada del uso comercial como SaaS ni de guardar datos.
- **Pendiente humano:** abrirla en un navegador, copiar el texto completo y pasármelo. Ver `INV_PLAN_CUENTAS_Y_CONTACTOS.md`.
- Los campos de `/injuries` y `/sidelined` siguen sin confirmar: se ven con una clave real (INV-02).

## Términos de TheStatsAPI (documentado; última actualización 1/4/2026)

| Tema | Qué dice |
|---|---|
| Licencia | No exclusiva, intransferible y revocable, para usar los datos «dentro de tus propias aplicaciones y productos» |
| Mostrar a usuarios finales | **Permitido** en aplicaciones, sitios y herramientas propias |
| Prohibido | Revender, sublicenciar o redistribuir el dato crudo; republicarlo en bloque como dataset o feed; crear un producto que compita ofreciendo sus datos como fuente o API |
| Almacenamiento | **Prohíbe cachear o guardar los datos más allá de lo razonablemente necesario para operar la aplicación.** Es ambiguo para StatsLine, que guarda en su base. Hay que preguntarlo por escrito |
| Atribución | No quitar ni ocultar la fuente «donde se exija» |
| Cuentas | Prohíbe usar varias cuentas para saltear límites o pruebas gratuitas |
| Reembolso | 14 días en planes pagos |
| Contacto | `support@thestatsapi.com` |
| Uso comercial | Su página de casos de uso dice que todos los planes permiten uso comercial; es marketing, no el contrato |

Conclusión: mostrar sus datos en StatsLine encaja. Guardarlos en nuestra base y exportarlos en PDF **hay que aclararlo por escrito antes de pagar**.

## Ajustes menores (verificados hoy)

| Tema | Resultado | Qué cambia |
|---|---|---|
| TransferRoom Summit Buenos Aires | Solo figura la edición del 3 y 4/6/2025. **No encontré edición 2026 ni 2027** | Marcarlo «sin edición anunciada» |
| Eventos de TransferRoom 2026 | Football Finance Forum, 9/11/2026, Lisboa; Virtual Agency Exchange, 10/6/2026, online | Opcional para agentes |
| Latam Football Forum | No encontré fecha ni sede confirmada para 2027 | Dejar «a confirmar» |
| FT Live Business of Football Summit | No lo reverifiqué hoy | Mantener «24 y 25/2/2027» con aviso |
| Start-Up Chile BIG13 | Postulación **cerrada el 24/11/2026**; la aceleración arranca en el primer semestre de 2027. La convocatoria anterior cerró el 25/5/2026, así que la próxima sería ~mediados de 2027 (inferencia) | Corregir «ventana cerca de mayo de 2027» |
| Fuego Sagrado (UADE HUB) | Perfil dijo que la próxima edición era para abril de 2026. **No hay fecha 2027 publicada** | Preguntarle a UADE HUB |

## Qué cambia en la presentación y el informe

1. Slide **Contrato**: pasar transfermarkt-datasets de «sin confirmar» a «medido: existe, 92,6 % en Liga Profesional, nada en el ascenso, congelado en julio».
2. Slide **Perfil** y **Funciones**: INV-08 pasa de «a probar» a «viable con cruce de nombres, falta permiso de la AFA».
3. Slides **Licencias** y **Camino**: agregar la cláusula de almacenamiento de TheStatsAPI, y corregir las fechas de Start-Up Chile y Fuego Sagrado.
4. Slide **RR. PP.**: marcar «sin edición anunciada» al TransferRoom Summit de Buenos Aires.

---

# INV-02 — Lesiones en API-Football (medido, plan gratuito) — 10/12/2026

Clave del plan Free (100 consultas por día, unas 10 por minuto, temporadas 2022 a 2024).

| Hallazgo | Resultado |
|---|---|
| Bandera de cobertura de lesiones en el catálogo de la API (`/leagues`) | Solo **2025**, en **Liga Profesional (128)** y **Primera Nacional (129)**. Ninguna en Federal A (134), B Metropolitana (131), C (132) ni D (133) |
| `/injuries` con el plan gratuito | **No probable**: «Free plans do not have access to this season» para 2025 y 2026. En 2024 devuelve 0 filas |
| `/sidelined` (historial por jugador) | **Funciona en el plan gratuito.** Campos: `type`, `start`, `end`. **No trae partidos perdidos** |

Muestra de 15 jugadores al azar por liga (temporada 2024, página 2 del listado):

| Liga | Jugadores con algún registro | Registros | Con inicio desde 2023 |
|---|---|---|---|
| Liga Profesional | 13 de 15 (87 %) | 83 | 19 |
| Primera Nacional | 4 de 15 (27 %) | 4 | 1 |
| Torneo Federal A | 0 de 15 | 0 | 0 |
| Primera B Metropolitana | 0 de 15 | 0 | 0 |

Conclusiones:
- API-Football sirve para lesiones **solo en la Liga Profesional**. En Primera Nacional la cobertura es parcial y casi sin datos recientes. En el resto no hay nada.
- Faltan los **partidos perdidos**. Se podrían estimar cruzando la fecha de fin con los partidos del equipo (cálculo propio, a validar).
- La muestra es chica (15 por liga) y de un solo listado: el margen de error es grande. Para decidir hay que repetirla con más jugadores y con Sportmonks (INV-01).
- Respuesta a la pregunta 11: **el historial de lesiones existe, por ahora, solo para la Liga Profesional con esta fuente.** Hay que decidir si se muestra solo ahí.

## INV-01: Sportmonks (plan Starter, prueba de 14 días desde 10/12/2026) — medido

Medición completa (no muestra) de las 5 ligas del plan, temporada 2026, con 313 llamadas (límite del plan: 2000 por hora).
Ruta de plantel: `squads/teams/{id}` (campos `start` y `end`). Ruta de lesiones: `teams/{id}?include=sidelined.type` (campos tipo, fecha de inicio, fecha de fin, partidos perdidos).

| Liga | Equipos | Jugadores en plantel | Con fecha `end` | Lesiones devueltas | Con fecha de fin de lesión |
|---|---|---|---|---|---|
| Liga Profesional | 31 | 897 | 882 (98 %) | 37 | 17 |
| Primera Nacional | 36 | 1.024 | 885 (86 %) | 8 | 1 |
| Federal A | 37 | 480 | 436 (91 %) | 0 | 0 |
| Primera B Metropolitana | 22 | 578 | 547 (95 %) | 9 | 4 |
| Primera C | 28 | 536 | 127 (24 %) | 1 | 0 |

Hallazgos:
- Cada lesión trae tipo, fecha de inicio, fecha de fin (a veces vacía) y partidos perdidos. API-Football no trae partidos perdidos.
- La ruta por equipo devuelve solo lesiones abiertas o recientes (ninguna completada). El historial sí existe por otra ruta: ver la subsección siguiente. El include `sidelined` no existe en Player.
- Federal A no devolvió ninguna lesión. Primera C casi no tiene contratos.
- La fecha `end` del plantel parece fin de contrato (muchas caen el 31/12), pero no está confirmado que lo sea. Falta compararla con Transfermarkt para jugadores de la Liga Profesional.
- Los datos son una foto del 10/12/2026; no se midió cuántos registros cambian por semana.

### INV-01b: historial de lesiones por partido (Sportmonks) — medido

Ruta: `fixtures/between/{desde}/{hasta}?include=sidelined.sideline;sidelined.type`, con los partidos del 1/1/2025 al 10/12/2026 de las 5 ligas (130 llamadas). Cada partido lista los jugadores indisponibles en esa fecha, con el registro de la lesión (inicio, fin, partidos perdidos, completada o no). Se cuentan lesiones distintas por `sideline_id`.

| Liga | Partidos | Lesiones y sanciones distintas | Jugadores | Con fecha de fin | Con partidos perdidos | Más antigua |
|---|---|---|---|---|---|---|
| Liga Profesional | 1.019 | 669 | 467 | 644 | 652 | 5/2023 |
| Primera Nacional | 1.302 | 104 | 85 | 94 | 99 | 11/2023 |
| Federal A | 1.075 | 3 | 3 | 3 | 3 | 9/2021 |
| Primera B Metropolitana | 909 | 19 | 19 | 14 | 18 | 8/2024 |
| Primera C | 867 | 7 | 7 | 4 | 7 | 3/2024 |

- Hay historial con fecha de inicio, de fin y partidos perdidos para la Liga Profesional (467 jugadores distintos, contra 897 en el plantel actual; 644 de 669 registros con fecha de fin y 631 marcados como completados) y, en mucho menor medida, para la Primera Nacional.
- Algunos registros son sanciones y no lesiones (categoría distinta de `injury`): 91 en Liga Profesional. Los tipos incluyen tarjeta roja.
- Federal A, Primera B Metropolitana y Primera C tienen muy pocos registros: no alcanzan para una ficha de historial.
- Solo se capturan lesiones que coinciden con un partido del período medido; las terminadas antes de 2025 no entran.

### INV-01c: contratos de Sportmonks contra Transfermarkt (Liga Profesional) — medido

Se cruzaron los 897 jugadores de plantel de Sportmonks con el dataset de Transfermarkt por fecha de nacimiento más coincidencia de nombre: 770 jugadores cruzados con fecha de contrato en ambos.
- Fecha de fin idéntica: 676 (88 %). Mismo año: 685 (89 %).
- Las diferencias suelen ser que Sportmonks tiene una fecha posterior; el dataset de Transfermarkt está congelado desde julio de 2026 y no refleja renovaciones posteriores.
- Conclusión: el campo `end` del plantel de Sportmonks es el fin de contrato, con la misma fecha que Transfermarkt en 9 de cada 10 casos.

---

# Novedades del 10/12/2026 (tarde)

## Sportmonks: la prueba se canceló
- Sportmonks canceló la prueba de 14 días por detectar **más de una prueba gratuita en cuentas distintas**. Hoy el token cargado solo tiene el plan gratuito, sin las ligas argentinas.
- **Regla desde ahora:** una sola cuenta y una sola prueba por proveedor. No se abren cuentas nuevas para repetir pruebas.
- Se redactó una respuesta a su soporte pidiendo reactivar una prueba en la cuenta del equipo (a enviar por el equipo).
- Todo lo medido antes (INV-01, INV-01b e INV-01c) **sigue válido**. Faltó medir: rendimiento de Sportmonks en Liga Profesional, B Metropolitana y Primera C, y la frecuencia de actualización.
- Un token no se comparte entre integrantes sin preguntar antes a Sportmonks si sus condiciones lo permiten.

## TheStatsAPI: la prueba trae solo 200 pedidos al mes
- La prueba de 7 días tiene **200 pedidos por mes** (cabecera `X-Monthly-Quota-Limit`), no los 100.000 del plan Starter. La primera corrida de medición los gastó sin guardar resultados.
- Catálogo confirmado con la clave real: Argentina tiene 4 competiciones (Campeonato de Reserva, Copa Argentina, Liga Profesional y Primera Nacional).
- Endpoints relevantes verificados en su referencia: `/football/teams/{id}/players` (`contract_until`, `market_value`) y `/football/teams/{id}/injuries-suspensions?current=false` (historial; trae motivo, inicio y regreso esperado, sin partidos perdidos).
- Pendiente: respuesta de su soporte (más cupo y licencia). El script de medición está listo y guarda el avance liga por liga.

## Goalserve
- La prueba no es automática: se pide por formulario y la habilita su equipo. Pendiente de respuesta.

## Presupuesto de datos
- El equipo subió el tope de datos a **USD 500 a 600 por mes** (antes, USD 150).
