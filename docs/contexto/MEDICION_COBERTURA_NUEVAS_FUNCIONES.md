# MEDICION_COBERTURA_NUEVAS_FUNCIONES.md

Medición de qué fuentes pueden alimentar las funciones nuevas del 11/12/2026: contrato (CON-001), lesiones (LES-001), tarjetas y sanciones (JUG-005), fotos y escudos (JUG-006) y representante (PER-002). Complementa `INVESTIGACION_FUENTES_DATOS.md` (14/11/2026).

Etiquetas: **[medido]** lo medimos con datos reales el 11/12/2026; **[estructura]** lo medimos, pero en una liga que no es argentina, así que prueba que el campo existe y no la cobertura; **[documentado]** figura en documentación; **[sin confirmar]** no se pudo ver.

## 1. Qué se midió hoy

### transfermarkt-datasets (`players.csv.gz`, CC0, corte de julio 2026) [medido]

Jugadores activos de la Liga Profesional (`ARG1`, última temporada 2025): **954 jugadores de 30 clubes**.

| Dato | Jugadores con el dato | Cobertura |
|---|---|---|
| Fin de contrato (`contract_expiration_date`) | 939 de 954 | **98,4 %** |
| Foto (`image_url`) | 954 de 954 | **100 %** |
| Valor de mercado | 896 de 954 | 93,9 % |
| Agente o representante (`agent_name`) | 667 de 954 | 69,9 % |

- **Solo hay Liga Profesional.** No figura ninguna otra competición argentina: ascenso sin contrato, foto ni valor.
- No trae escudos de clubes en este archivo (hay `current_club_id`; los escudos habría que verlos en otro archivo del dataset, sin confirmar).
- No trae lesiones ni sanciones.
- El corte es de julio 2026: de los 939 con fecha, 8 figuran ya vencidos y 472 vencen en los próximos 6 meses. Esos números **no son confiables para hoy** porque un contrato renovado después de julio no aparece. Para alertas hace falta una actualización frecuente.
- **No distingue "libre"**: los jugadores sin club figuran sin equipo, pero eso mezcla retirados y libres de verdad (2.986 sin club en el archivo con temporada 2025 o posterior, de todo el mundo). `libre` (RN-039) necesita otra fuente o una regla de corte.
- La licencia de las imágenes del dataset es la de Transfermarkt, no CC0: **hay que consultarla por escrito antes de mostrarlas** (ver 3).

### Sportmonks, prueba de 14 días (plan Starter, 5 ligas argentinas) [medido]

Medido el 11/12/2026 con la prueba de la cuenta de un integrante del equipo (termina el 25/12/2026 y después cobra EUR 29 por mes: cancelar antes si no se sigue). Plantel de la temporada 2026 de cada liga, una consulta por liga. Un jugador que figura en dos plantel se cuenta una vez. "Con foto" = la imagen no es la genérica (`placeholder.png`). "Con escudo" = el equipo trae imagen propia.

| Liga | Equipos | Jugadores | Con foto | Con fin de contrato | Con escudo |
|---|---|---|---|---|---|
| Liga Profesional | 31 | 900 | 649 (72 %) | 885 (98 %) | 30 de 31 (97 %) |
| Primera Nacional | 36 | 1.024 | 354 (35 %) | 885 (86 %) | 36 de 36 (100 %) |
| Primera B Metropolitana | 22 | 578 | 56 (10 %) | 547 (95 %) | 22 de 22 (100 %) |
| Primera C | 28 | 533 | 28 (5 %) | 127 (24 %) | 22 de 28 (79 %) |
| Torneo Federal A | 37 | 480 | 67 (14 %) | 436 (91 %) | 26 de 37 (70 %) |

Lesiones (`sidelined`, por equipo de la temporada): registros con tipo, categoría, fecha de inicio, fecha de fin (a veces vacía) y partidos perdidos.

| Liga | Equipos con al menos una lesión | Registros de lesión |
|---|---|---|
| Liga Profesional | 22 de 31 | 38 |
| Primera Nacional | 6 de 36 | 8 |
| Primera B Metropolitana | 6 de 22 | 9 |
| Primera C | 1 de 28 | 1 |
| Torneo Federal A | 0 de 37 | 0 |

- **Primera D no está en el plan** (la prueba incluye 5 ligas): sin medir. El dataset de Transfermarkt tampoco la cubre.
- **Contrato:** se acerca al 80 % de RN-043 en cuatro de cinco ligas (86 a 98 %), pero Primera C llega solo al 24 %.
- **Fotos:** solo la Liga Profesional pasa cerca del 80 % (72 %, no llega). En el ascenso casi todas son la imagen genérica. Transfermarkt sigue siendo el que cubre fotos en la Liga Profesional (100 %).
- **Escudos:** 97 a 100 % en tres ligas; Primera C (79 %) y Federal A (70 %) no llegan al 80 %.
- **Lesiones:** poco volumen fuera de la Liga Profesional. Que no haya registros no prueba que no haya lesionados: puede ser que no los carguen. Para LES-001 conviene mostrar "Dato no disponible" y no "sin lesiones" (RN-008).
- Los fines de contrato del ascenso **no son confiables solos**: casi todos caen el 31/12/2026 (ver más abajo la comparación con Transfermarkt). Hay que validarlos con una muestra a mano antes de usarlos en alertas.
- Faltan sin medir: sanciones y tarjetas (no se consultó) y la calidad de los datos de rendimiento.

## 1.b Comparación por función y por liga con las demás fuentes (11/12/2026)

Misma regla de etiquetas. Solo Transfermarkt y Sportmonks tienen números medidos para estas funciones. Del resto, lo único firme es lo que dice su documentación o lo que midió la investigación del 14/11/2026. **Ninguna cifra de esta tabla que no diga [medido] sirve para decidir.**

**Ligas que cubre cada fuente** (según `INVESTIGACION_FUENTES_DATOS.md` y las mediciones de hoy):

| Fuente | Liga Prof. | Primera Nacional | B Metro | Federal A | Primera C | Primera D |
|---|---|---|---|---|---|---|
| Transfermarkt-datasets | Sí [medido] | No | No | No | No | No |
| Sportmonks (plan de prueba) | Sí [medido] | Sí [medido] | Sí [medido] | Sí [medido] | Sí [medido] | No incluida en el plan |
| API-Football | Sí [medido] | Sí [medido] | Sí [medido] | Sí [medido] | Sin jugadores [medido] | Pocos (142) [medido] |
| TheStatsAPI | Sí [medido] | Sí [medido] | No [medido] | No [medido] | No [medido] | No [medido] |
| FootyStats | Sí [documentado] | Sí [documentado] | Sí [documentado] | Sí [documentado] | Sí [documentado] | Sí [documentado] |
| Goalserve | Por nombre, sin confirmar | Sí [documentado] | Sí [documentado] | Por nombre, sin confirmar | Sí [documentado] | Sí [documentado] |
| OpenFoot | Sí [documentado] | Sí [documentado] | No | No | No | No |
| BeSoccer, TheSportsDB | Sin confirmar | Sin confirmar | Sin confirmar | Sin confirmar | Sin confirmar | Sin confirmar |

**Qué dato trae cada fuente, por función:**

| Función | Transfermarkt-datasets | Sportmonks | API-Football | TheStatsAPI | FootyStats | Otras |
|---|---|---|---|---|---|---|
| **Contrato** (CON-001/002) | Liga Prof. 98 % [medido]; ascenso: nada | Liga Prof. 98 %, P. Nacional 86 %, B Metro 95 %, Federal A 91 %, P. C 24 % [medido] | No lo trae [documentado] | `contract_until` en el plantel; si viene lleno en ligas menores, sin confirmar [documentado] | No [medido] | TheSportsDB: endpoint de contratos sin campos documentados; Goalserve y BeSoccer sin confirmar |
| **Foto del jugador** (JUG-006) | Liga Prof. 100 % [medido]; ascenso: nada. Licencia sin confirmar | Liga Prof. 72 %, P. Nacional 35 %, B Metro 10 %, Federal A 14 %, P. C 5 % [medido] | Trae foto [documentado]; **sin clave no se midió** | Sin confirmar | Sin confirmar | TheSportsDB tiene campos de foto (`strThumb`, `strCutout`); cobertura sin medir |
| **Escudo del club** | No viene en el archivo de jugadores [medido] | 70 a 100 % (ver 1) [medido] | Trae escudo [documentado]; sin clave no se midió | Sin confirmar | Sin confirmar | TheSportsDB: 10 de 10 clubes con escudo en cada una de 3 ligas del ascenso, **muestra mínima** [medido] |
| **Lesiones** (LES-001) | No | Liga Prof. 38 registros, ascenso 18 en total [medido] | Endpoint de lesiones [documentado]; sin clave no se midió | Sin confirmar | No [medido] | BeSoccer tiene endpoint de lesiones [documentado]; ligas sin confirmar |
| **Tarjetas** (JUG-005) | No | Sin consultar | Completas en Liga Prof.; en el ascenso solo minutos y posición [medido 14/11] | `discipline` [documentado] | Sí, tarjetas por jugador [medido en la página de la API] | Goalserve sin confirmar |
| **Sanciones** | No | Sin consultar | Sin confirmar | Sin confirmar | No | Ninguna fuente medida |
| **Representante** (PER-002) | 70 % en Liga Prof. [medido] | No | No | No | No | BDFA y Wikidata sin confirmar |

### Sportmonks: contratos, tarjetas, sanciones y lesiones en detalle [medido 11/12/2026]

Mismos datos de la prueba de 14 días (temporada 2026). Tarjetas con una muestra al azar de 30 jugadores por liga (`/players/{id}?include=statistics.details`); contratos y lesiones sobre todos los jugadores y equipos de cada liga.

**Contratos del ascenso: qué tan confiables son las fechas**

| Liga | Jugadores con fin de contrato | De esos, con fin el 31/12/2026 | Comentario |
|---|---|---|---|
| Liga Profesional | 885 | 357 (40 %) | Reparto parejo entre años (2026 a 2030) |
| Primera Nacional | 885 | 701 (79 %) | Concentrado |
| B Metropolitana | 547 | 497 (91 %) | Casi todos igual |
| Federal A | 436 | 393 (90 %) | Casi todos igual |
| Primera C | 127 | 122 (96 %) | Casi todos igual, y solo 24 % tiene fecha |

- **Control contra Transfermarkt en la Liga Profesional** (cruce por fecha de nacimiento y nombre): de 776 jugadores cruzados, la fecha coincide en **681 (88 %)**. Las diferencias son sobre todo renovaciones posteriores al corte de julio de Transfermarkt (Sportmonks más nuevo). En la Liga Profesional la fecha es confiable.
- **En el ascenso no hay segunda fuente para comparar.** En Argentina muchos contratos terminan el 31/12, así que una fecha de 31/12 puede ser real, pero un 79 a 96 % en la misma fecha es más compatible con una fecha por defecto cuando no se conoce el contrato. **No se pueden usar para alertas de "por vencer" hasta validarlos a mano** (issue de validación de contratos).

**Tarjetas y minutos (30 jugadores al azar por liga)**

| Liga | Con alguna estadística de la temporada | Con minutos jugados | Con amarillas cargadas | Con rojas cargadas |
|---|---|---|---|---|
| Liga Profesional | 30 de 30 | 29 | 18 | 2 |
| Primera Nacional | 27 de 30 | 27 | 19 | 2 |
| B Metropolitana | 19 de 30 | **0** | 15 | 5 |
| Federal A | 22 de 30 | 22 | 19 | 3 |
| Primera C | **2 de 30** | 0 | 0 | 1 |

- Las tarjetas **solo aparecen cuando el jugador tiene al menos una**: que falte "Yellowcards" en un jugador con minutos significa 0, no dato faltante. En cambio, un jugador **sin estadística de la temporada** es dato faltante ("Dato no disponible", RN-008).
- Liga Profesional, Primera Nacional y Federal A traen estadísticas completas (minutos, pases, duelos, rating). **B Metropolitana trae solo goles, tarjetas y cambios, sin minutos**; Primera C casi nada.

**Sanciones:** hay **3 registros** en las cinco ligas (categoría `suspended`): "No Eligibility" (Liga Profesional, 3 partidos), "Red Card Suspension" (Primera Nacional, 2 partidos) y "Suspension Through Sports Court" (Primera C, 59 partidos). Traen tipo, fecha de inicio, fecha de fin (a veces vacía) y partidos perdidos, pero **solo las vigentes**: no es un historial disciplinario.

**Lesiones en detalle:** 56 registros de la categoría `sidelined`, 53 lesiones y 3 sanciones.
- **Todos están vigentes** (ninguno completado). El más antiguo es de noviembre de 2023. Mediana de 21,5 partidos perdidos (máximo 116); solo 23 de 56 tienen fecha de fin (mediana de 232 días). **No hay lesiones ya curadas**, así que no sirve para un historial (LES-001); sirve para saber quién está lesionado ahora.
- Hay 26 tipos distintos. **Ligamento cruzado: 24 de 53** (más de 4 de cada 10); el resto son desgarros, fracturas, cirugías y "Unknown Injury" (3). Esto sugiere que solo se cargan lesiones largas o graves y que las lesiones cortas (golpes, sobrecargas) no aparecen.
- No encontré un endpoint de lesiones por jugador: el `include=sidelined` solo existe sobre equipos.

### Sportmonks: segunda pasada (contratos del ascenso, tarjetas con más muestra e historial de lesiones) [medido 11/12/2026]

**1. ¿Las fechas de fin de contrato del ascenso son reales o por defecto?** Prueba pedida por el PO: si hay jugadores con contrato más allá de 2026, la fuente carga fechas distintas y los 31/12/2026 son más creíbles.

| Liga | Equipos | Con al menos un contrato posterior a 2026 | Equipos con todos los contratos en 2026 | Equipos sin ninguna fecha | Jugadores con fecha y contrato posterior a 2026 |
|---|---|---|---|---|---|
| Liga Profesional | 30 | 30 (100 %) | 0 | 0 | 527 de 885 (60 %) |
| Primera Nacional | 36 | 34 (94 %) | 2 | 0 | 183 de 885 (21 %) |
| B Metropolitana | 22 | 17 (77 %) | 5 | 0 | 50 de 547 (9 %) |
| Torneo Federal A | 37 | 20 (54 %) | 15 | 2 | 42 de 436 (10 %) |
| Primera C | 28 | 5 (18 %) | 19 | 4 | 5 de 127 (4 %) |

- **Primera Nacional y B Metropolitana:** en casi todos los equipos hay jugadores con contrato a 2027 o 2028, así que la fuente carga fechas distintas y los 31/12/2026 son **creíbles** (por ejemplo, ya en la Liga Profesional, donde cruzamos contra Transfermarkt, coinciden en el 88 %).
- **Federal A:** la mitad de los equipos no tiene ningún contrato posterior a 2026; en esos hay que sospechar valores por defecto. **Primera C:** la mayoría de los equipos no tiene ninguna fecha distinta; **no usar**.
- Sigue siendo una prueba indirecta: no confirma jugador por jugador. Una muestra a mano en 2 o 3 equipos de cada liga lo cerraría.

**2. Tarjetas: cobertura con 100 jugadores al azar por liga** (margen de error de unos ±10 puntos).

| Liga | Con alguna estadística de la temporada | Con minutos jugados | Con estadísticas completas (minutos y pases) | Con tarjeta registrada |
|---|---|---|---|---|
| Liga Profesional | 98 % | 93 % | 93 % | 68 % |
| Primera Nacional | 93 % | 90 % | 89 % | 66 % |
| Torneo Federal A | 78 % | 76 % | 76 % | 60 % |
| B Metropolitana | 57 % | **1 %** | 0 % | 47 % |
| Primera C | **9 %** | 0 % | 0 % | 4 % |

La cobertura que importa para JUG-005 es "con alguna estadística de la temporada" (si falta, hay que mostrar "Dato no disponible", RN-008). La columna "con tarjeta registrada" es menor porque la fuente no carga el campo cuando el jugador no tiene tarjetas: faltarlo en un jugador con estadísticas significa 0, no dato faltante.

**3. Historial de lesiones y sanciones: existe, con `sidelinedHistory`.** Corrijo lo dicho antes: el `include=sidelined` solo trae lo vigente, pero **`include=sidelinedHistory` en el endpoint de equipos trae todas las bajas de todos los jugadores del club, también las ya resueltas**, desde 2001 (consulta de los 154 equipos, una por equipo). Trae tipo (por ejemplo "Torn Muscle Bundle", "Cruciate Ligament Tear"), categoría (lesión o sanción), fecha de inicio, fecha de fin y partidos perdidos. **No trae pierna, lado ni gravedad** (no dice "rodilla derecha").

Jugadores del plantel actual con al menos una lesión registrada en cualquier equipo cubierto:

| Liga | Plantel | Con 1 o más lesiones | Con 2 o más | Con 1 o más sanciones | Equipos sin ningún registro |
|---|---|---|---|---|---|
| Liga Profesional | 900 | 567 (63 %) | 389 | 381 (42 %) | 0 de 31 |
| Primera Nacional | 1.024 | 222 (22 %) | 100 | 126 (12 %) | 5 de 36 |
| B Metropolitana | 578 | 25 (4 %) | 6 | 32 (6 %) | 5 de 22 |
| Torneo Federal A | 480 | 32 (7 %) | 13 | 30 (6 %) | 20 de 37 |
| Primera C | 533 | 7 (1 %) | 3 | 8 (2 %) | 26 de 28 |

- Liga Profesional: 5.913 registros (3.877 lesiones y 2.034 sanciones), la mayoría de 2023 a 2026. Es un historial rico.
- **Limitación:** son solo las bajas registradas **mientras el jugador estuvo en un club cubierto** por el plan (las seis ligas argentinas del plan, no los clubes del exterior ni Primera D). No hay verdad externa para saber cuánto falta: un jugador sin registros puede estar sano o simplemente sin cargar. En el ascenso (menos del 10 % de los jugadores con una lesión registrada) **no se puede afirmar que sea poco propenso a lesiones**.
- **También resuelve las sanciones de JUG-005** en las mismas ligas, con el mismo nivel de cobertura (42 % de los jugadores de la Liga Profesional con alguna sanción registrada).

**Otras fuentes para el historial:** TheStatsAPI documenta `GET /football/players/{id}/injuries-suspensions?current=false`, que devuelve todos los registros, también los pasados (campos: estado, motivo, fecha de inicio, retorno estimado). Hay que medir si los llena en Argentina (prueba de 7 días). TransferRoom ofrece historial de lesiones en 50 ligas, con 25 datos por jugador (incluye tipo, duración y recurrencia), pero sin precio publicado ni confirmación de Argentina. API-Football no sirve (no cubre lesiones en Argentina).

### API-Football, plan gratuito, temporada 2024 [medido 11/12/2026]

El plan gratuito (100 pedidos por día, 10 por minuto) solo deja ver las temporadas 2022 a 2024: **se midió la temporada 2024, no la actual**. Para foto de jugador se miró la primera página de `/players` (20 jugadores) y dos planteles por liga (`/players/squads`). Es una muestra chica, no el total de cada liga.

| Liga | Escudos (equipos con logo) | Foto: URL presente (muestra) | Lesiones (`/injuries`) | Tarjetas y minutos cargados en la página de 20 jugadores | Duelos |
|---|---|---|---|---|---|
| Liga Profesional | 28 de 28 | 20 de 20 y 69 de 69 | **0 registros**; la propia API declara `injuries: false` | 17 de 20 | 17 de 20 |
| Primera Nacional | 38 de 38 | 20 de 20 y 29 de 29 | 0 | 10 de 20 | 0 |
| B Metropolitana | 23 de 23 | 20 de 20 y 61 de 61 | 0 | 9 de 20 | 0 |
| Torneo Federal A | 38 de 38 | 20 de 20 y 56 de 56 | 0 | 16 de 20 | 0 |
| Primera C | 25 de 25 | 20 de 20 y 19 de 19 | 0 | **0 de 20** | 0 |

- **Escudos:** 100 % en las cinco ligas, la mejor cobertura de todas las fuentes medidas.
- **Foto:** la URL viene en el 100 % de la muestra. Se bajaron y miraron las fotos de 20 jugadores de la Liga Profesional y 20 de Primera Nacional (de los fixtures del repo): las 40 imágenes son distintas entre sí (ninguna se repite, así que no hay una silueta genérica compartida) y en Primera Nacional se vieron a ojo: son fotos reales. **B Metropolitana, Federal A y Primera C quedan sin revisar**: la cuenta gratuita de API-Football quedó suspendida (ver abajo) antes de bajar esas muestras.
- **Lesiones:** la API declara que no cubre lesiones en ninguna liga argentina y las consultas devolvieron 0 registros. **Para LES-001 no sirve.**
- **Tarjetas:** solo la Liga Profesional trae también duelos (estadísticas completas). En el ascenso los campos de tarjetas vienen cargados solo para algunos jugadores y, como el valor 0 puede ser real o por defecto, **no se pueden dar por confiables**. En Primera C no hay estadísticas de jugador.
- **Contrato:** `/players/squads` no trae fecha de fin de contrato.

**Lo que se probó hoy y no sirvió:**
- **TheSportsDB:** la clave de prueba pública (`123`) devuelve datos de demostración (equipos de Inglaterra) para cualquier liga, y la búsqueda por liga corta en 10 equipos. **No se puede medir la cobertura argentina sin un plan propio** (USD 9 por mes).
- **OpenFoot:** no respondió desde este entorno (sin conexión).
- **TheStatsAPI, FootyStats (planes con ligas menores), Goalserve, BeSoccer:** necesitan clave, prueba o plan. No hay ninguna en este entorno. (API-Football se midió después, ver arriba.)

**Lectura (hallazgos, no decisiones):**
1. Con lo medido, **Sportmonks es la única fuente con contrato en el ascenso** (cuatro de cinco ligas, con fechas a validar). Ninguna otra lo trae verificado.
2. **Foto:** ninguna fuente medida llega al 80 % fuera de la Liga Profesional. Transfermarkt cubre la Liga Profesional al 100 %, con licencia pendiente.
3. **Lesiones:** API-Football no las cubre en Argentina [medido]. Hoy solo Sportmonks las trae, con poco volumen en el ascenso.
4. **Tarjetas:** API-Football las trae completas solo en la Liga Profesional. Para el ascenso faltan en las dos fuentes medidas.
5. **Escudos:** API-Football los trae al 100 % en las cinco ligas y es la fuente que ya usamos. Faltan TheStatsAPI (prueba de 7 días) y TheSportsDB (USD 9) para cerrar la comparación.

## 2. Lo que no se pudo medir y qué hace falta

| Fuente | Qué falta medir | Qué se necesita |
|---|---|---|
| **Sportmonks** | Sanciones y tarjetas; muestra a mano de fines de contrato; Primera D | Primera D no está en el plan de 5 ligas |
| **API-Football** | Foto y escudo (documentados), lesiones y sanciones en las 6 ligas | La clave de la cuenta (no está en este entorno) |
| **TheStatsAPI** | `contract_until` y `market_value` del plantel en ligas menores | Prueba de 7 días; antes, consultar sus términos (limitan guardar los datos) |
| **Goalserve, BeSoccer, FootyStats, TheSportsDB** | Todo | Pruebas de cada una; la investigación del 14/11/2026 las ubica como poco probables |
| **transfermarkt-datasets** (otros archivos) | Escudos y valores históricos | Revisar los demás archivos del dataset |

## 3. Qué dice esto para decidir (hallazgos, no decisiones)

1. **Contrato, foto y representante están cubiertos hoy en la Liga Profesional** con una fuente que ya usamos (ADR-0004). En el ascenso no hay ninguna fuente confirmada: el umbral de 80 % de RN-043 **no se cumple en el ascenso** con lo que tenemos.
2. **Lesiones:** Sportmonks trae los campos pedidos, pero los llena casi solo en la Liga Profesional (38 registros); en el ascenso hay 18 en total.
3. **Sanciones:** ninguna fuente medida las trae. Las tarjetas sí vienen en las estadísticas de temporada.
4. **Representante:** el dataset trae el nombre del agente en el 70 % de la Liga Profesional. Sirve para sugerir a quién invitar a PER-002, **no para crear perfiles** (decisión del 11/12/2026). Mostrar el nombre del agente de un jugador es un dato personal de terceros: consulta de Ley 25.326 antes.
5. **Licencias:** cada fuente nueva pide consulta por escrito y una ADR antes de implementarse. En particular, las imágenes de Transfermarkt y los términos "uso no comercial" de Sportmonks.

## 4. Orden propuesto para seguir

1. Pedir la clave de API-Football y medir lesiones, tarjetas y fotos en las 6 ligas (0 costo).
2. (Hecho el 11/12/2026) Sportmonks medido en 5 ligas; falta validar a mano una muestra de contratos del ascenso.
3. Con ambos resultados, armar la tabla final por liga y decidir fuente (ADR).
4. Consultar licencias por escrito de la fuente elegida.
