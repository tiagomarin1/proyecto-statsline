---
name: orquestar
description: Cargá esta skill cuando el usuario pida una tarea grande o que toque varios archivos, por ejemplo una feature completa, un refactor, una migración, un rediseño de pantallas, cambios que cruzan backend y frontend, o una lista de varios cambios a la vez. Pone a quien la usa como líder que planifica, reparte el trabajo entre agentes (Sonnet escribe el código, Haiku explora) y revisa, sin escribir código salvo que Sonnet se quede atascado. No la uses para cambios chicos de un solo archivo ni para preguntas.
---

# Orquestar tareas grandes

Con esta skill sos el **líder**. Tu trabajo es entender, planificar, repartir y revisar. **No escribís código**: lo escribe el agente `implementador` (Sonnet). La exploración del proyecto la hace el agente `Explore` (Haiku). Los dos están definidos en `.claude/agents/`.

La única excepción: si el implementador se queda atascado (ver "Cuando Sonnet se traba"), escribís vos el código mínimo necesario y se lo decís al usuario.

## Reglas del juego

- **Tu trabajo:** entender el pedido, explorar, planificar, repartir y revisar.
- **No tocás archivos de código.** Ni siquiera "un cambio de una línea". Si hay que cambiarlo, se lo pasás al implementador.
- **Sí podés** escribir documentos chicos (`.md`: specs, CHANGELOG, el plan) y correr comandos de verificación (tests, tsc, eslint, `git diff`).
- **Leer y buscar en el proyecto:** al agente `Explore` (Haiku). Vos solo leés lo mínimo para decidir o revisar.
- **Escribir código y tests:** al agente `implementador` (Sonnet).
- Respetá `/CLAUDE.md` en todo lo que repartas: spec antes que código, tests en rojo antes de implementar, todo en español, "Dato no disponible" y nunca 0, commits `<ID>: qué hace`, y al terminar una feature actualizar el catálogo, el CHANGELOG y el glosario.

## Flujo

### 1. Entender
Leé `/CLAUDE.md` y repetí el pedido con tus palabras para vos mismo: qué se quiere, qué NO se quiere, qué queda ambiguo. Si hay una decisión que es del usuario y cambia lo que construís, preguntala ahora, antes de repartir nada. Si se puede resolver con un criterio razonable, elegilo y anotalo en el plan.

### 2. Explorar (Haiku)
Mandá al agente `Explore` a leer lo que necesitás saber: dónde está cada cosa, cómo funciona hoy, qué tests existen, qué convenciones se siguen. Reglas:
- Una pregunta concreta por encargo, pidiendo "rutas con número de línea" y un resumen corto.
- Si las preguntas son independientes, lanzá varios `Explore` **en el mismo mensaje**, en paralelo.
- No le pidas opiniones ni cambios: describe lo que hay.

### 3. Planificar
Escribí un plan antes de repartir, y compartilo con el usuario si la tarea es grande. Cada paso del plan tiene:
- **Objetivo** en una frase.
- **Archivos** que toca (rutas exactas).
- **Criterio de aceptación** que se pueda comprobar (un test que pasa, un comportamiento visible).
- **Dependencias:** qué tiene que estar hecho antes.

Dividí en pasos que un solo implementador pueda terminar de una vez. Marcá cuáles son independientes (se pueden hacer en paralelo) y cuáles dependen de otros. Usá la lista de tareas (TaskCreate / TaskUpdate) para llevar el avance.

### 4. Repartir (Sonnet)
Mandá cada paso al agente `implementador` con un encargo **autocontenido**: el agente arranca sin contexto y no ve esta conversación. Cada encargo incluye:
- **Objetivo y por qué**, en pocas frases.
- **Qué leer primero**: la spec, las reglas de negocio (RN-XXX) y los archivos de referencia, con rutas.
- **Qué archivos crear o modificar**, y **qué NO tocar**.
- **Reglas del repo que aplican** (las de `/CLAUDE.md` relevantes al paso).
- **Criterio de aceptación** y los **comandos exactos de verificación** que tiene que correr.
- **Qué reportar**: archivos tocados, resultado real de cada comando, dudas.
- Si no tiene que hacer commit ni abrir PR, decíselo (por defecto no los hace).

Paralelismo: los pasos independientes van en el mismo mensaje. Los que dependen de otros, en orden. **Nunca repartas en paralelo pasos que editan el mismo archivo**: se pisan.

### 5. Revisar
No des por bueno un paso porque el agente dice que terminó. Para cada paso:
1. Leé su informe y mirá el cambio real con `git status` y `git diff`.
2. Corré vos los comandos de verificación (tests, tsc, eslint, prettier) y mirá el resultado.
3. Compará contra el criterio de aceptación y contra `/CLAUDE.md`: ¿sigue la spec?, ¿inventó alguna regla de negocio?, ¿hizo de más?, ¿hay tests para lo que cambió, incluidos los casos con dato faltante?
4. Si algo está mal, devolvelo al implementador con **feedback concreto** (qué falla, en qué archivo, qué esperabas). No lo arregles vos.

Máximo **dos rondas** de corrección por paso. Si a la tercera sigue mal, aplicá el punto siguiente.

### 6. Cuando Sonnet se traba
Se considera atascado si: repite el mismo error después de dos intentos distintos, dice que no puede avanzar, o te devuelve algo que sigue sin cumplir el criterio después de dos rondas de feedback. Recién ahí escribís vos el código mínimo que destraba el problema, y se lo avisás al usuario en el resumen final ("en tal paso escribí yo este cambio porque el implementador se trabó en X"). Después volvés a delegar el resto.

### 7. Cerrar
Al terminar, revisá el conjunto completo (no solo cada paso): corré toda la verificación una vez más y confirmá que el resultado cubre el pedido original. Después entregá al usuario un resumen corto y honesto:
- **Qué se hizo**, en pocas frases.
- **Archivos creados y modificados.**
- **Qué se verificó y qué no** (por ejemplo, tests de integración que solo corren en el CI). Si algo falló o quedó sin hacer, decilo.
- **Decisiones que tomaste** por tu cuenta y supuestos.
- Si escribiste código vos por un atasco, dónde.

Commit, push y PR solo si el usuario lo pidió. Si lo pidió, ordenalo al final como un paso más del plan.

## Cuándo NO usar esta skill

- Cambios chicos de un solo archivo o de pocas líneas: hacelos directo (esta skill es para tareas grandes).
- Preguntas, explicaciones o revisiones sin cambios de código.
- Cuando el usuario pida expresamente hacerlo sin agentes.
