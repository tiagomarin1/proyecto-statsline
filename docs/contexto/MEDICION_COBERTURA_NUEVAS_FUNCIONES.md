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

### Sportmonks [estructura]

La clave de este entorno es de un plan gratuito: **no ve ninguna liga argentina** (las 6 devuelven "sin acceso"). Solo ve Superliga danesa y Premiership escocesa. Con la Superliga danesa (12 equipos, 327 jugadores) se midió qué campos trae:

| Dato | Resultado | Lectura |
|---|---|---|
| Fin de contrato en el plantel (`end`) | 321 de 327 (98 %) | El campo existe y viene lleno en esa liga |
| Foto del jugador | 327 de 327 | Existe |
| Escudo del equipo | 12 de 12 | Existe |
| Lesiones (`sidelined`) | tipo, fecha de inicio, fecha de fin y **partidos perdidos** | Coincide con lo que pidió el PO (LES-001) |

**Esto no prueba nada para Argentina.** Falta medirlo en las 6 ligas argentinas con un plan que las incluya (ver 2). La ficha de Sportmonks ya muestra que en Primera C y D casi no hay datos de rendimiento.

## 2. Lo que no se pudo medir y qué hace falta

| Fuente | Qué falta medir | Qué se necesita |
|---|---|---|
| **Sportmonks** | Contrato, foto, escudo y lesiones en las 6 ligas argentinas | Prueba de 14 días con tarjeta o el plan Starter (EUR 29, 5 ligas): alguien del equipo carga la tarjeta |
| **API-Football** | Foto y escudo (documentados), lesiones y sanciones en las 6 ligas | La clave de la cuenta (no está en este entorno) |
| **TheStatsAPI** | `contract_until` y `market_value` del plantel en ligas menores | Prueba de 7 días; antes, consultar sus términos (limitan guardar los datos) |
| **Goalserve, BeSoccer, FootyStats, TheSportsDB** | Todo | Pruebas de cada una; la investigación del 14/11/2026 las ubica como poco probables |
| **transfermarkt-datasets** (otros archivos) | Escudos y valores históricos | Revisar los demás archivos del dataset |

## 3. Qué dice esto para decidir (hallazgos, no decisiones)

1. **Contrato, foto y representante están cubiertos hoy en la Liga Profesional** con una fuente que ya usamos (ADR-0004). En el ascenso no hay ninguna fuente confirmada: el umbral de 80 % de RN-043 **no se cumple en el ascenso** con lo que tenemos.
2. **Lesiones:** la única fuente con los campos pedidos que pudimos ver es Sportmonks, pero no sabemos si los llena en Argentina.
3. **Sanciones:** ninguna fuente medida las trae. Las tarjetas sí vienen en las estadísticas de temporada.
4. **Representante:** el dataset trae el nombre del agente en el 70 % de la Liga Profesional. Sirve para sugerir a quién invitar a PER-002, **no para crear perfiles** (decisión del 11/12/2026). Mostrar el nombre del agente de un jugador es un dato personal de terceros: consulta de Ley 25.326 antes.
5. **Licencias:** cada fuente nueva pide consulta por escrito y una ADR antes de implementarse. En particular, las imágenes de Transfermarkt y los términos "uso no comercial" de Sportmonks.

## 4. Orden propuesto para seguir

1. Pedir la clave de API-Football y medir lesiones, tarjetas y fotos en las 6 ligas (0 costo).
2. Sacar la prueba de 14 días de Sportmonks y medir contrato, foto, escudo y lesiones en las 6 ligas, con los mismos 30 jugadores por liga que usa su ficha.
3. Con ambos resultados, armar la tabla final por liga y decidir fuente (ADR).
4. Consultar licencias por escrito de la fuente elegida.
