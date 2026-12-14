# Constitución del proyecto

Principios no negociables. Las specs, los diseños y el código deben respetarlos. Cambiar este documento requiere aprobación humana explícita y un ADR.

## I. La spec es la fuente de verdad
El comportamiento del sistema es el descrito en `specs/`. Código sin spec es deuda; spec sin código es plan. Si difieren, gana la spec hasta que un humano decida lo contrario.

## II. Test primero
Todo comportamiento de producción nace de un test que falló antes. Cada criterio de aceptación (`AC-x.y`) tiene al menos un test que lo nombra.

## III. Verificación determinista
"Funciona" significa `npm run verify` con exit 0. Mismo código + mismas specs ⇒ mismo resultado, en cualquier máquina:
- sin red real en tests;
- reloj, azar y entorno inyectados;
- `TZ=UTC` y orden estable de archivos.

## IV. Los guardrails no se negocian
Umbrales de cobertura, patrones prohibidos y checks de trazabilidad solo se modifican por decisión humana documentada en un ADR, nunca para hacer pasar un cambio.

## V. Simplicidad
La solución más simple que satisfaga los AC. Sin dependencias nuevas sin ADR. Sin abstracciones especulativas.

## VI. Humano en el bucle
Los humanos aprueban specs (`draft → approved`) y decisiones de arquitectura. Los agentes proponen, implementan y verifican.
