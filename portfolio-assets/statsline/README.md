# StatsLine — material de portfolio

Plataforma web para que clubes de fútbol chicos y medianos de Argentina busquen y comparen jugadores por rendimiento y presupuesto.
Generado en local (base PostgreSQL descartable) con `scripts/demo-seed.py` y `scripts/demo-capturas.cjs`. Usuario ficticio `demo@example.com`, club "Deportivo Norte". Sin producción, sin claves.
Los jugadores y sus métricas son los de los fixtures públicos del repo (API-Football y Transfermarkt, valores en EUR); los datos de usuario y club son inventados.

Escritorio 1600x1000 (PNG)
- `01-inicio.png`: portada con el mensaje "Ficha con datos, no a ojo".
- `02-ingresar.png`: pantalla de ingreso del club demo (contraseña enmascarada).
- `03-buscar-filtros.png`: filtros de posición, liga y presupuesto máximo (EUR 2.000.000).
- `04-buscar-resultados.png`: 2 candidatos con valor de mercado, rating y métricas, más el aviso de 4 jugadores sin valor publicado.
- `05-ficha-jugador.png`: ficha de Santiago Arias Naranjo: valor de referencia EUR 1.200.000 (Transfermarkt) y métricas vs. promedio de su posición.
- `06-comparar-misma-fuente.png`: comparación de dos defensores de Liga Profesional, sin aviso.
- `07-comparar-aviso-fuentes.png`: comparación entre ligas con fuentes distintas; destaca el aviso "no son directamente comparables".
- `08-seguimiento.png`: lista de seguimiento de Deportivo Norte con tres jugadores guardados.

Celular 390x844 @2x (PNG, 780x1688)
- `09-movil-buscar-resultados.png`: resultados filtrados con presupuesto en versión móvil.
- `10-movil-ficha-jugador.png`: ficha con valor de mercado y métricas en móvil.
- `11-movil-comparar-aviso-fuentes.png`: comparación con el aviso de fuentes distintas, en móvil.
- `12-movil-seguimiento.png`: lista de seguimiento en móvil.
- `13-movil-inicio.png`: portada en móvil.

Videos 1280x800 (~12 s, webm + mp4)
- `14-video-buscar-ficha-seguimiento`: filtra defensores de Liga Profesional hasta EUR 2.000.000, abre la ficha de Rojo (EUR 125.000) y lo guarda en seguimiento.
- `15-video-comparar-aviso-fuentes`: elige dos defensores de ligas con distinta fuente y muestra el aviso de comparabilidad.
