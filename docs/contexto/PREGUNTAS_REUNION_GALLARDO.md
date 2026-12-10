# Reunión con Juan Gallardo — preguntas y guion

Jueves 10/12/2026, 18:30. Documento de preparación del equipo StatsLine (Equipo 04, UADE).

## 1. Objetivo de la reunión

Salir con tres cosas: (a) una puerta abierta para un piloto con clubes, ligas o representantes; (b) una opinión experta sobre el modelo financiero y la monetización; (c) un próximo paso concreto con fecha.

## 2. Qué se le cuenta (5 minutos)

1. **Qué se hizo con lo marcado en la defensa.**
   - Monetización: el plan Club Plus se propone en USD 99 (a prueba en el piloto; si más de la mitad lo rechaza, vuelve a USD 79), el plan Club queda en USD 29 como entrada y se suma el informe de fichaje a USD 49 por uso.
   - Fuentes de datos: se revisaron las fuentes y se midió su cobertura por liga.
   - Evaluación financiera: se realizó con VAN, TIR y repago, en cuatro escenarios.
2. **De dónde sale el crecimiento.** El ascenso argentino son unos 123 clubes; el salto depende de agentes, ligas, informes premium y Brasil.
3. **Datos.**
   - Sportmonks confirmó por escrito (15/11/2026, soporte, plan Básico) el uso comercial y el almacenamiento propio, sin revender el feed sin procesar. Es una respuesta de soporte, no un contrato.
   - Primera Nacional y Federal A tienen datos de rendimiento en 68–84 % de los jugadores medidos; las lesiones están casi vacías fuera de la Liga Profesional. Primera C tiene datos parciales (contrato en 24 %). Primera D figura en la cobertura declarada, con profundidad sin medir.
   - Están pendientes las respuestas de TheStatsAPI y de Goalserve.
4. **Riesgos, dichos de entrada.** La licencia de los datos de la AFA (sanciones) no tiene permiso de uso comercial; los precios no se probaron con clubes; agentes, ligas y marcas son hipótesis sin validar; el financiamiento disponible no paga sueldos.

## 3. Preguntas prioritarias (en este orden)

### P1. Problemática que él ve
> «Mencionó que ustedes intentaron algo y que les surgió una problemática. ¿Qué intentaron, qué ocurrió y qué haría distinto hoy?»

Para qué: puede revelar el obstáculo real del sector (datos, licencias, precio o venta). Se repregunta hasta entender si StatsLine puede resolverlo.

### P2. Piloto y contactos
> «¿Conoce clubes, ligas o representantes con quienes pudiera presentarnos esta semana para un piloto?»

Para qué: lo que más falta es comprobar que alguien paga. Pedir nombres concretos y quién hace la presentación.

### P3. Compra en un club de ascenso
> «En un club de ascenso, ¿quién decide la compra de una herramienta como esta y cómo se le vende?»

Para qué: define a quién apuntan los mensajes y los precios (cuerpo técnico, dirigencia o administración).

### P4. Plan para agentes
> «Nuestro escenario de crecimiento se apoya en el plan para agentes (hipótesis de USD 49 por mes). ¿Lo considera viable y a qué agentes entrevistaríamos primero?»

Para qué: validar el supuesto más grande del escenario D. Se llevan 10 a 20 entrevistas como meta.

### P5. Tasa de descuento (TREMA)
> «Usamos una tasa de descuento de [COMPLETAR CON LA TASA DEL MODELO] por [justificación]. ¿La considera razonable para una empresa de este tipo?»

Para qué: es la pregunta técnica clave de la evaluación prometida. **No se hace en blanco**: se presenta la tasa usada y se pide que la valide o la corrija. Si no hay una tasa justificada, no se lleva.

### P6. Criterio de éxito y próximo paso
> «¿Qué resultado del piloto lo convencería de que el negocio funciona (por ejemplo, tres clubes pagando un mes)? ¿Qué deberíamos tener listo para una próxima reunión?»

Para qué: se van con un criterio de validación y una tarea con fecha.

## 4. Preguntas si sobra tiempo

- ¿Un respaldo por mail del soporte de un proveedor de datos alcanza, o conviene un contrato firmado antes de vender?
- ¿Qué función eliminaría del producto inicial?
- ¿Considera que el informe de fichaje por uso (USD 49) y el plan mensual se complementan o se canibalizan?
- ¿Recomienda sumar una o dos personas de relaciones públicas, como sugirió otro jurado? ¿Con qué perfil?
- ¿Qué marcas o patrocinadores (indumentaria, representación) conoce con interés en clubes de ascenso?

## 5. Preguntas que no se hacen

- **Cobertura técnica de las APIs** o aspectos de la Ley 25.326: no es su terreno; se resuelven con proveedores y con un abogado.
- **«¿USD 99 le parece caro?» en abstracto:** ya opinó que USD 79 es barato. Se presenta cómo se va a probar y se pregunta por el criterio de éxito (P6).
- **La licencia de Sportmonks:** ya está respondida por escrito. Solo se menciona como dato.

## 6. Afirmaciones a verificar antes de decirlas

| Afirmación | Estado |
|---|---|
| Sportmonks permite uso comercial y almacenamiento | **Verificada** (mail del 15/11, ticket Sportmonks-115427). Aclarar que es soporte y plan Básico |
| Primera Nacional y Federal A con «datos completos» | **No decir.** Medido: rendimiento 68–84 %, lesiones 8 % y 0,6 % |
| Primera C y D «sin datos en ninguna fuente» | **Matizar.** C: contrato en 24 %. D: en la cobertura declarada de Sportmonks, sin medir |
| Goalserve «30 días gratis» | **Sin verificar.** Decir «pedimos la prueba» |
| Genius Sports como proveedor oficial de la AFA | **Sin verificar.** Confirmar la fuente o decir «según tenemos entendido» |
| VAN de +10.777 USD, 21 de 223 llegadas, 98 % sin valor de mercado | **Confirmar con el modelo y la medición original** |
| Club Plus a USD 99 | Es una **propuesta de piloto**, no una decisión |
| Escenario C «realista pero optimista» | Reformular: «el más probable, con supuestos optimistas» y nombrar cuáles |
| Costo estimado del jugador (sueldo mínimo AFA más ajustes) | Mostrar siempre como **estimado**; regla en `REGLAS_DE_NEGOCIO.md` como «(propuesta)» |

## 7. Lo que todavía falta (para decir con franqueza)

- Pruebas de TheStatsAPI y Goalserve pendientes de respuesta (mails y formulario ya enviados).
- Permiso de uso comercial de los boletines de la AFA (sanciones): medidos en 7 boletines, 98 % de extracción en el Tribunal de Disciplina; Federal A y Primera D sin cobertura.
- Los precios no se probaron con clubes.
- Representantes, ligas y marcas son hipótesis sin validar.
- Lesiones útiles solo en Liga Profesional y Primera Nacional.

## 8. Cierre

Agradecer, repetir los compromisos acordados (nombres de contactos, fecha de la próxima reunión) y anotarlos en el momento.
