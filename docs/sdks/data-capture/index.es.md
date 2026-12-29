---
sourceHash: 8f76848dc36fd61a5beaf2f460b2899841f32f55
title: Captura de datos e identidad
ogTitle: Captura payloads, enmascara campos e identifica usuarios
---

{#Data-Capture-and-Identity}
# Captura de datos e identidad

OpenTelemetry aporta los traces, logs y métricas que recibe monoscope. Los SDK de cada framework añaden el contexto de la solicitud, la captura opcional de payloads y utilidades para reportar errores. Configura estas funciones antes de enviar tráfico de producción.

{#Choose-the-Data-You-Need}
## Elige los datos que necesitas

| Dato | De dónde viene | Qué configurar |
|---|---|---|
| Tiempos, método y estado HTTP | Instrumentación HTTP | Inicializa OpenTelemetry antes que las librerías de la aplicación. |
| Bodies de solicitud y respuesta | SDK de monoscope para tu framework | Activa la captura de bodies de forma explícita y después enmascara los campos sensibles. |
| Payloads HTTP salientes | La integración del SDK con el cliente HTTP | Configura el wrapper del cliente compatible y sus opciones de enmascaramiento. |
| Usuario y tenant | Tu capa de autenticación | Llama a las funciones de identidad dentro de la solicitud activa. |
| Correlación de sesiones del navegador | SDK de navegador y propagación en el backend | Conserva el baggage W3C y el contexto de trace entre servicios. |
| Spans de workers y tareas programadas | Instrumentación de colas o tu tracer | Cubre cada punto de entrada que no sea HTTP. |
| Logs y métricas de la aplicación | Providers de OpenTelemetry de cada señal | Configura sus exporters además del exporter de traces. |

La captura de bodies está desactivada por defecto en los SDK actuales de Node.js, Python, Go, PHP, Java y .NET. El Plug heredado de Phoenix captura bodies y usa una ruta de ingesta aparte. Consulta su [guía](/docs/sdks/elixir/phoenix/) antes de activarlo. Los nombres exactos de configuración y los clientes compatibles cambian según el framework. Usa la [guía de tu framework](/docs/sdks/) para ver sus opciones.

{#Enable-Body-Capture-and-Redaction-Together}
## Activa la captura de bodies y el enmascaramiento a la vez

En Express, crea el cliente después de configurar OpenTelemetry y antes de registrar las rutas:

```ts
import { Monoscope } from "@monoscopetech/express";

const monoscopeClient = Monoscope.NewClient({
  captureRequestBody: true,
  captureResponseBody: true,
  redactHeaders: ["x-api-key"],
  redactRequestBody: ["$.password", "$.payment.card_number"],
  redactResponseBody: ["$.access_token"],
});

app.use(monoscopeClient.middleware);
```

Este fragmento supone que ya tienes una `app` de Express, un body parser y el SDK de OpenTelemetry inicializado. Consulta la [configuración completa de Express](/docs/sdks/nodejs/expressjs/).

En estas opciones, las rutas del body son JSONPaths. Cada ruta debe coincidir con la forma real de tu JSON. Usa una solicitud sintética para confirmar que el enmascaramiento funciona antes de activar la captura con tráfico real.

Los headers enmascarados por defecto dependen de la versión del paquete instalada. Configura `authorization`, `cookie`, `set-cookie`, `proxy-authorization` y las claves de tu aplicación de forma explícita cuando actualices o uses un paquete antiguo. Los paquetes publicados de Java `2.0.9` y Phoenix `0.1.2` no incluyen algunos valores por defecto presentes en el código más reciente de sus repositorios. Consulta las guías de esos frameworks para ver el comportamiento de cada versión.

Enmascarar un header no elimina el mismo valor de una URL, un parámetro de query, un mensaje de log u otro atributo del span. Configura cada ruta de captura que pueda contener datos sensibles.

{#Identify-Users-and-Tenants}
## Identifica usuarios y tenants

Llama a las funciones después de la autenticación, mientras el span del middleware de la solicitud está activo. Usa IDs estables de tu aplicación.

{#Nodejs}
### Node.js

```ts
import { setUser, setTenant } from "@monoscopetech/express";

// Inside an authenticated request handler:
setUser({ id: user.id, email: user.email, name: user.name });
setTenant({ id: organization.id, name: organization.name });
```

{#Python}
### Python

```python
from monoscope_fastapi import set_user, set_tenant

# Inside an authenticated request handler:
set_user({"id": user.id, "email": user.email, "name": user.name})
set_tenant({"id": organization.id, "name": organization.name})
```

Estos fragmentos usan los objetos `user` y `organization` de tu aplicación. Basta con los IDs si no quieres enviar nombres ni correos.

Las funciones escriben estos atributos en el span:

| Valor de la función | Campo de consulta |
|---|---|
| ID de usuario | `attributes.user.id` |
| Correo del usuario | `attributes.user.email` |
| Nombre del usuario | `attributes.user.full_name` |
| ID del tenant | `attributes.tenant.id` |
| Nombre del tenant | `attributes.tenant.name` |

Las llamadas fuera del alcance de la solicitud del middleware no adjuntan identidad. Los atributos del span de la solicitud no se copian automáticamente a cada span hijo ni a cada log.

Encuentra las solicitudes de un tenant con:

```kql
attributes.tenant.id == "acme"
```

Para el trabajo en segundo plano, adjunta de forma explícita los atributos de identidad necesarios al span del worker. Conserva el contexto de trace a través de la integración con la cola para seguir la solicitud hasta el worker.

{#Correlate-Sessions-Across-Browser-and-Backend}
## Correlaciona sesiones entre navegador y backend

El SDK de navegador envía la identidad de la sesión en el baggage W3C. El middleware de backend compatible lee `session.id` del contexto de baggage activo y lo adjunta al span de la solicitud.

Para tu propio identificador de sesión del servidor, llama a `setSession(id)` en Node.js o a `set_session(id)` en Python dentro del alcance de la solicitud. El valor aparece como `attributes.session.id` en las consultas.

Un identificador de sesión vincula eventos. El replay del navegador también requiere la [configuración de replay del SDK de navegador](/docs/sdks/Javascript/browser/). Definir solo un ID de sesión en el backend no crea una grabación.

En solicitudes entre orígenes, permite los headers de propagación de trace que exijan tu instrumentación del navegador y tu política de CORS. Asegúrate de que los proxies conserven `traceparent` y `baggage`. Usa solo destinos aprobados para la propagación desde el navegador.

{#Verify-the-Result}
## Verifica el resultado

1. Envía una solicitud sintética autenticada con un usuario, un tenant y un payload conocidos.
2. Abre la solicitud en **Explorer**.
3. Revisa **Attributes**, **Headers**, **Req Body** y **Res Body**.
4. Comprueba que aparecen los campos de identidad esperados.
5. Comprueba que los headers y campos JSON sensibles están enmascarados.
6. Abre **View trace** para revisar las llamadas salientes y los spans de los workers.

Si faltan datos, usa la [solución de problemas de integración](/docs/sdks/troubleshooting/). Para ver ejemplos de investigación, consulta el [recetario de consultas](/docs/dashboard/dashboard-pages/query-cookbook/).
