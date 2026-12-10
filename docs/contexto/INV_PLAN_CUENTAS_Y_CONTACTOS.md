# Cuentas, contactos y mensajes — INV-01 a INV-11

Todo lo que sigue es una **propuesta** del equipo de investigación. Los correos con `[...]` son datos que completa el equipo. No inventé ningún correo: solo figuran los que aparecen en documentos oficiales.

## 1. Cuentas para las pruebas (bloque B)

Importante: no puedo registrarme yo. Los registros piden correo propio, verificación y a veces tarjeta. Cada alta la hace una persona del equipo con el **correo del proyecto** (no uno personal).

| Tarea | Cuenta | Dónde | Plan | Qué me tienen que dar | Cuidado |
|---|---|---|---|---|---|
| INV-01 | Sportmonks (ya existe, prueba vencida el 30/11) | Panel de la cuenta existente | Reactivar Starter (EUR 29) o pedir extender la prueba | Token de API | Preguntar si el plan Starter incluye «sidelined» (lesiones) y contratos |
| INV-02 | API-Football | Panel del proveedor (`api-football.com`) | Pro, USD 19 | Clave de API | Si alcanza con el plan gratuito, probar primero con ese |
| INV-03 | TheStatsAPI | `thestatsapi.com` | Prueba gratis de 7 días | Clave de API | **Una sola cuenta y una sola prueba** (sus términos prohíben varias). Activarla cuando yo tenga el script listo para gastar bien los 7 días |
| INV-05 | Goalserve | Su sitio | Prueba de 30 días | Clave | Solo ascenso bajo |
| INV-05 | iSports API | Su sitio | Prueba gratuita | Clave | Cobertura declarada por el proveedor, sin confirmar |

### Cómo me pasan las claves sin mostrarlas en el chat
1. Me avisan «cuenta X lista».
2. Yo abro un formulario seguro de la sesión: ustedes pegan la clave ahí. **Yo nunca veo el valor.**
3. La clave queda guardada en el entorno y se envía solo a ese proveedor.
4. Esta sesión puede necesitar permiso para que el entorno llegue a cada host (`api.sportmonks.com`, el de API-Football, el de TheStatsAPI, etc.). Lo pido yo y ustedes aprueban.

Nunca pegar claves en el chat, en el repositorio ni en documentos.

### Qué haré con cada clave (para que no se desperdicie la prueba)
- **INV-01 y 02:** 40 jugadores al azar por liga. Medir los 4 campos (tipo, inicio, fin, partidos perdidos) y la cobertura por equipo (criterio ≥ 80 %). Confirmar desde qué temporada hay historial.
- **INV-03:** pedir `/coverage/leagues`; probar lesiones, suspensiones y `contract_until`; pedir B Metropolitana, Federal A, C y D; leer cómo responde el campo `current=false`.
- **INV-05:** minutos, goles y asistencias para el 70 % de los jugadores en B Metro, C y D.

## 2. Quién hace cada tarea del bloque C

| Tarea | Depende de | Quién puede hacerlo | Se puede hacer ahora |
|---|---|---|---|
| INV-06 BDFA, ligas, AFA, Genius | Contactos y reunión | Una persona del equipo + los jurados que conozcan la AFA | Los mensajes sí; la respuesta no |
| INV-07 Licencias | Correo del equipo | Una persona de **producto o datos** | **Sí, hoy**, con las plantillas de abajo |
| INV-09 Legal | Un abogado | UADE HUB / contacto de la facultad | Preguntas listas (sección 4); falta el abogado |
| INV-11 Cotizaciones | Formularios de ventas | Una persona del equipo | **Sí, hoy** |
| INV-12 Representantes | Contactos | Todo el equipo | Guía lista |
| INV-13 Marcas | Contactos | Todo el equipo + el jurado | Mapa parcial listo |

Los nombres de las personas los decide el equipo.

## 3. A quién contactar en INV-06

| Destino | Qué pedir | Canal | Estado |
|---|---|---|---|
| **Tribunal de Disciplina de la AFA** | Permiso de uso comercial de los boletines y formato estructurado | `tribunaldisciplina@afa.org.ar` (figura en los boletines). Es un canal del tribunal, no comercial: conviene que un jurado o la facultad presente la consulta | Mensaje 6 |
| **Tribunal del Interior (Federal A)** | Lo mismo | `tribunaldisciplinacf@afa.org.ar` (figura en los boletines) | Mensaje 6 |
| **BDFA** | Acuerdo de datos del ascenso | No encontré un correo público. Revisar el pie y la sección «contacto» de `bdfa.com.ar` | Mensaje 7 |
| **Ligas / AFA comercial** | Qué datos ceden, formato, condiciones | A averiguar; preguntar al jurado a quién dirigirse | Pregunta de la reunión |
| **Genius Sports** | ¿Existe licencia sin apuestas? | Formulario comercial de su sitio. Es el socio exclusivo de la AFA en datos oficiales, según fuentes del informe | Mensaje 8 |

## 4. INV-09: qué averiguar con el abogado

1. ¿Es lícito mostrar el **historial de lesiones** (dato de salud) de un jugador a un club cliente? ¿Con qué base legal y qué aviso?
2. ¿Hay que **inscribir la base de datos de jugadores** ante la AAIP? ¿Quién es responsable del tratamiento: StatsLine o el club?
3. ¿Se pueden publicar **sanciones del Tribunal de Disciplina** (documentos públicos) y notas de prensa con link? ¿Hasta cuándo?
4. ¿Qué pasa con **menores de edad** (juveniles del ascenso)? ¿Hay que excluirlos por completo?
5. ¿Qué **canal de reclamo** hace falta y cuál es el plazo de respuesta (la AAIP indica 5 días hábiles para corregir un error reclamado)?
6. **Responsabilidad por contenido de terceros** (notas de prensa citadas): ¿cómo evitar un reclamo por difamación?
7. ¿Se puede **transferir datos al exterior** (servidores, APIs de fuera del país)?
8. ¿Qué dice la reforma de la Ley 25.326 y el proyecto de «desindexación» hoy?
9. ¿Se puede usar **`agent_name`** (representante) del dataset de Transfermarkt para armar listas de contacto?
10. **Licencias de datos:** ¿alcanza la respuesta por correo de Sportmonks, o hace falta contrato? ¿Qué riesgo deja la licencia CC0 de transfermarkt-datasets?

Entrega esperada: una lista **escrita** de qué se publica y qué no.

## 5. INV-11: ¿puedo ver las cotizaciones?

**No son visibles.** Wyscout (Hudl), Opta (Stats Perform), EnetPulse, InStat, SciSports, Driblab y SkillCorner **no publican precios**: hay que pedir cotización por formulario ventas. Los precios que figuran en el informe vienen de competidores y son estimaciones.

Cómo seguir:
1. Mandar el mensaje 9 a Hudl Wyscout, Stats Perform y EnetPulse desde el formulario comercial de cada uno.
2. Pedir **tres cosas por escrito**: precio, cobertura de Argentina (Primera Nacional, B Metro, C, D) y si hay acceso por API.
3. Guardar las respuestas en `docs/contexto/` y pasármelas: actualizo informe, Excel y presentación.

## 6. Mensajes listos

### Mensaje 1 — API-Football (licencia)
**Para:** formulario de contacto o soporte del panel de API-Football. *No hallé un correo publicado.*
**Asunto:** Uso comercial de datos en una plataforma de scouting para clubes

> Hola,
> Somos el equipo de StatsLine (proyecto de la Universidad Argentina de la Empresa), una plataforma web para clubes de fútbol de Argentina que permite buscar, comparar y ver fichas de jugadores. Usamos su API con el plan [plan] y queremos lanzar comercialmente en [fecha].
> Necesitamos confirmar por escrito:
> 1. ¿El plan [plan] permite usar los datos en un SaaS comercial que cobra suscripción a clubes?
> 2. ¿Podemos guardar los datos en nuestra base y refrescarlos a diario?
> 3. ¿Podemos mostrarlos a usuarios finales y exportarlos en PDF?
> 4. ¿Podemos tener como clientes a agentes de jugadores y ligas, además de clubes?
> 5. Si hace falta un plan comercial, ¿cuál es el precio?
> Además: ¿el endpoint de lesiones (`/injuries`) y `/sidelined` incluyen tipo de lesión, fecha de inicio, fecha de fin y partidos perdidos? ¿Cubren Primera Nacional, Federal A y Primera B Metropolitana?
> Gracias. Saludos,
> [Nombre] · [correo del equipo] · [teléfono]

### Mensaje 2 — TheStatsAPI
**Para:** `support@thestatsapi.com`
**Asunto:** Commercial use, data storage and Argentine lower-league coverage

> Hello,
> We are building StatsLine, a web scouting platform for small and mid-size Argentine football clubs. We are evaluating your API (trial account [correo]). Before subscribing we need written answers to:
> 1. Your Terms (updated April 1, 2026) allow displaying data inside our own end-user application. Does that cover a paid SaaS charged to clubs?
> 2. The Terms prohibit caching or storing data "beyond what is reasonably necessary to operate your application". May we store the data in our own database and refresh it daily?
> 3. May we export player data in PDF reports for our clients?
> 4. May agents and leagues be customers, not only clubs?
> 5. Is there a commercial plan or additional price?
> 6. Is attribution required? In what form?
> Coverage: we need Liga Profesional, Primera Nacional, Torneo Federal A, Primera B Metropolitana, Primera C and Primera D. Can you activate them? For each, please tell us which of these exist: player stats, injuries (type, start, end date, matches missed), suspensions and `contract_until`.
> Thank you,
> [Name] · [team email]

### Mensaje 3 — Sportmonks (seguimiento)
**Para:** el mismo hilo de correo del 15/11/2026.
**Asunto:** Re: Licencia de uso comercial — confirmación en la suscripción

> Hola [nombre],
> Gracias por la respuesta del 15/11. Queremos dejarla asociada a nuestra suscripción, porque sus condiciones de suscripción prevalecen sobre las generales. Les pedimos confirmar por escrito:
> 1. Que lo respondido (uso comercial permitido, sin reventa del feed, caché permitida, sin atribución obligatoria) figure en las condiciones de nuestra suscripción [plan].
> 2. Si exportar datos en PDF para nuestros clientes está permitido.
> 3. Si podemos tener como clientes a agentes y ligas, además de clubes.
> 4. Si existe un plan comercial aparte y su precio.
> 5. El límite de un dominio (art. 5.6): ¿cómo se trata un subdominio?
> Y dos consultas de datos: ¿el plan [plan] incluye lesiones («sidelined») con fecha de fin y partidos perdidos, y fechas de contrato en planteles? ¿Cubren Primera Nacional, Federal A y B Metropolitana?
> Saludos,
> [Nombre]

### Mensaje 4 — Goalserve / iSports (prueba del ascenso bajo)
**Para:** formulario o soporte de cada uno.

> Hello. We are evaluating your API for a scouting platform for Argentine clubs (commercial use). Please confirm: (1) coverage of Primera B Metropolitana, Primera C and Primera D (and Torneo Federal A) including **per-player** stats (minutes, goals, assists); (2) injuries and contract end date, if any; (3) whether the plan allows commercial SaaS use, storage and display to end users, and (4) the price. Trial account: [correo].

### Mensaje 5 — Plantilla genérica para cualquier fuente nueva
Usar las cinco preguntas del mensaje 1 (SaaS comercial, guardar, mostrar y PDF, agentes y ligas, precio) y el pedido de cobertura de las seis ligas.

### Mensaje 6 — AFA, Tribunal de Disciplina
**Para:** `tribunaldisciplina@afa.org.ar` (Tribunal de Disciplina) y `tribunaldisciplinacf@afa.org.ar` (Tribunal del Interior)
**Asunto:** Consulta sobre uso de boletines oficiales en una plataforma de análisis

> Estimados,
> Somos un equipo de estudiantes de UADE que desarrolla StatsLine, una plataforma para clubes de ascenso. Los boletines del Tribunal se publican en PDF en el sitio de la AFA. Quisiéramos consultar:
> 1. ¿Podemos reproducir las sanciones por jugador (nombre, club, sanción, fecha, artículo) en nuestra plataforma, citando el boletín?
> 2. ¿Existe un formato estructurado, más allá del PDF?
> 3. ¿A quién dirigimos un pedido de uso comercial?
> Quedamos a disposición.
> [Nombre] · [correo] · [teléfono]

### Mensaje 7 — BDFA
**Para:** el contacto del sitio `bdfa.com.ar` (a ubicar)

> Hola. Somos el equipo de StatsLine, una plataforma de scouting para clubes de ascenso. BDFA tiene la cobertura más completa del ascenso argentino. Nos gustaría conversar sobre un acuerdo: qué datos podrían cederse o licenciarse, en qué formato y con qué condiciones, y cómo se citaría a BDFA en nuestra plataforma. ¿Podemos coordinar una llamada de 20 minutos?

### Mensaje 8 — Genius Sports (vía su formulario comercial)

> Hello. We are a student startup building a scouting platform for Argentine lower-division clubs. We understand Genius Sports holds official data rights with AFA. Is there any licence for non-betting, non-media use (club analytics and scouting)? Can you share coverage by league and indicative pricing?

### Mensaje 9 — Cotización Wyscout, Opta y EnetPulse

> Hello. We are building StatsLine, a SaaS scouting platform for Argentine football clubs below the top flight. We would like a quotation for API access to: (1) player statistics and event data for Primera Nacional, Torneo Federal A, Primera B Metropolitana, Primera C and Primera D; (2) injury history (type, start/end date, matches missed); (3) contract data. Please indicate: price (monthly/annual), coverage by league, whether commercial SaaS redistribution is licensed, and minimum contract term. Our budget is limited; please share any startup or academic tier.

## 7. Mensajes para quienes dependen de los jurados
Preguntar al jurado, en la reunión de hoy: a quién dirigir cada pedido de la AFA, las ligas y las marcas. Las preguntas ya están en la slide «Preguntas».
