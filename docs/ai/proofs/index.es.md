---
sourceHash: 991ade3b4d4de5fb2261f08510e37ac84027960b
title: Demostraciones para pull requests
ogTitle: Registra el comportamiento de un pull request en la base y en el head
---

{#Proofs-for-Pull-Requests}
# Demostraciones para pull requests

Una demostración registra un comando, un test, una solicitud de API o una interacción en el navegador sobre dos revisiones fijadas. monoscope ejecuta la misma preparación y la misma demostración en la merge base y en el head del pull request, en máquinas virtuales separadas. El resultado muestra el comportamiento antes y después del cambio.

Las demostraciones forman parte de las [revisiones de impacto en producción](/docs/ai/impact-reviews/). La telemetría de producción describe el servicio desplegado. Una demostración describe el código ejercitado en el entorno de revisión.

{#Request-a-Proof}
## Pide una demostración

Después de conectar la GitHub App, el mapeo de servicios y la rutina de revisión, comenta en el pull request:

```text
@monoscope prove it, show what happens when checkout times out twice
```

También puedes usar `@monoscope test`. Indica el comportamiento a ejercitar y el resultado esperado. Para un cambio de UI, nombra la página, la interacción y el tamaño de pantalla.

Las revisiones automáticas pueden grabar demostraciones cuando el cambio lo necesita. Los cambios de documentación, de formato y similares normalmente solo necesitan el diff. Una petición explícita de demostración pide una grabación o una afirmación no verificada junto con el motivo.

{#Interpret-the-Evidence}
## Interpreta la evidencia

| Resultado | Significado |
|---|---|
| **Matches** | El comportamiento grabado respalda la afirmación. |
| **Differs** | La grabación muestra un comportamiento distinto del que se afirma. |
| **Unverified** | La revisión no pudo establecer la afirmación. Lee qué requisito previo falta o la explicación de cobertura. |

Abre primero la grabación del head. Compárala con la grabación de la merge base, las etiquetas de revisión y los códigos de salida. Las demostraciones en navegador también pueden incluir capturas de pantalla y capítulos.

Una base que falla y un head que pasa pueden demostrar una corrección cuando ambos ejecutan la misma aserción relevante. Un comando que pasa, por sí solo, no demuestra el comportamiento esperado. Los fallos de preparación y las dependencias faltantes dejan la afirmación sin verificar.

La revisión puede reportar otro problema si la grabación expone un comportamiento roto fuera de la afirmación. Una demostración solo respalda lo que ejercita.

{#Add-a-Repository-Recipe}
## Agrega una receta al repositorio

Crea `.monoscope/PROOF.md` en tu repositorio. La revisión lee la receta de la revisión base. Haz merge de la receta antes de esperar que los pull requests posteriores la usen.

Describe:

1. Las herramientas, versiones de dependencias y fixtures que necesita la aplicación.
2. Un comando de preparación que deje lista la aplicación, la arranque y termine.
3. El comando o la interacción en el navegador que demuestra el comportamiento.
4. La aserción que distingue el comportamiento anterior del esperado.
5. El comportamiento que este entorno no puede verificar.

Mantén la preparación separada de la grabación. La instalación de dependencias, las migraciones y la preparación de datos de ejemplo van en la preparación. La grabación debe mostrar el resultado que quien revisa necesita evaluar.

{#Example-A-Nodejs-API}
### Ejemplo: una API de Node.js

Adapta esta receta a los scripts reales y al endpoint de fixtures de tu repositorio:

```markdown
# Proofs for this repository

Use Node.js 22 and the committed package-lock.json.
Use synthetic orders. No production credentials are required.

## Setup

Run `npm ci`, then `npm run build`.
Start `npm run start:proof` on port 3000 in the background.
Wait for `http://127.0.0.1:3000/health` to return 200.
The proof server seeds one order and a local payment-provider stub.

## Retry behavior

POST /proof/checkout with scenario `timeout-twice`.
Print the response and the provider stub's recorded calls.
Assert that all retries use the same idempotency key.
The same command must exercise both the base and head revisions.

## Limits

The stub verifies local retry behavior.
It cannot establish how the real payment provider handles a timeout.
```

No agregues scripts solo para que coincidan con este ejemplo. Usa los puntos de entrada que tu aplicación realmente ofrece.

{#Browser-Proofs}
## Demostraciones en navegador

Para un cambio visual, indica en la receta la URL local, el comando de preparación y los pasos. Formula una aserción observable, como un menú que se mantiene dentro del viewport.

Las demostraciones en navegador usan Playwright y Chromium cuando el entorno de revisión los ofrece. Una demostración puede incluir un video, hasta cuatro capturas recortadas y etiquetas de capítulo. Captura la interacción y el estado resultante. Una captura del código fuente no demuestra el comportamiento de la UI.

{#Environment-and-Limits}
## Entorno y límites

- Cada comparación usa revisiones base y head fijadas en máquinas virtuales nuevas.
- Las VM de demostración pueden leer los registros de paquetes compatibles. No hay acceso a servicios externos arbitrarios ni a credenciales de producción.
- Usa stubs de servicios locales y fixtures sintéticos para las dependencias externas.
- La instalación de herramientas debe funcionar sin acceso root.
- Mantén las demostraciones acotadas. Las revisiones permiten como máximo tres intentos de demostración.
- Una preparación exitosa puede convertirse en una receta guardada para revisiones posteriores. Los cambios en la receta base invalidan la preparación guardada incompatible.

Si el build es lento, describe el objetivo real más pequeño que ejercite el cambio. Si faltan herramientas o estado de la aplicación necesarios, el resultado debe explicar esa limitación.

{#If-a-Proof-Is-Unverified}
## Si una demostración queda sin verificar

Lee el motivo antes de cambiar el pull request:

- **Falta preparación:** agrega a la receta un comando local repetible y fixtures.
- **Dependencia externa:** usa un stub local e indica qué no puede demostrar ese stub.
- **Fallo de build o de ejecución:** reproduce el fallo con el mismo comando y las dependencias fijadas.
- **Comportamiento fuera de la grabación:** pide una demostración acotada con una aserción directa.

Después de corregir la preparación, pide otra revisión o usa **Rerun review** en la revisión más reciente. Mantén los checks de CI para el comportamiento fuera del escenario grabado.
