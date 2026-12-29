---
sourceHash: 9005853bc994b90f0ebc9d386dea400bb3f98d80
title: Solución de problemas de integración
ogTitle: Soluciona la falta de logs, traces y métricas
---

{#Integration-Troubleshooting}
# Solución de problemas de integración

Empieza por la primera señal que falta. Que la prueba de la CLI funcione demuestra que la CLI puede enviar datos al proyecto que tiene seleccionado. No demuestra que la instrumentación o el exporter de tu aplicación funcionen.

{#No-Events-in-Explorer}
## No hay eventos en Explorer

1. Comprueba que Explorer muestra el proyecto correcto.
2. Selecciona un rango de tiempo reciente y quita los filtros de servicio, entorno y consulta.
3. Envía una solicitud a la aplicación después de reiniciarla con la instrumentación activada.
4. Revisa los errores del exporter de OpenTelemetry de la aplicación.
5. Comprueba que el proceso de la aplicación recibe la configuración del endpoint, el protocolo y la API key.

Un archivo `.env` no se carga solo en todos los runtimes. Exporta las variables antes de que arranque el proceso, o cárgalas con el mecanismo de configuración del framework. Las asignaciones en la shell sin `export` no llegan a los procesos hijos.

No imprimas tu API key mientras revisas la configuración. Comprueba solo que existe y a qué proyecto pertenece.

{#Match-the-Endpoint-to-the-Protocol}
## Usa el endpoint que corresponde al protocolo

Usa una de estas combinaciones:

| Transporte | `OTEL_EXPORTER_OTLP_ENDPOINT` | `OTEL_EXPORTER_OTLP_PROTOCOL` |
|---|---|---|
| gRPC | `https://otel.monoscopehq.com` | `grpc` |
| HTTP con protobuf | `https://otel.monoscopehq.com` | `http/protobuf` |

Si tu proyecto te da un endpoint distinto de estos valores predeterminados, usa ese. El paquete del exporter tiene que admitir el transporte que elijas.

En los exporters OTLP/HTTP estándar, el endpoint general es una URL base. El exporter le agrega `/v1/traces`, `/v1/metrics` o `/v1/logs`. Un endpoint específico de una señal, como `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, necesita la URL completa de esa señal.

No agregues `/v1/traces` a un endpoint gRPC. Consulta la [configuración del exporter de OpenTelemetry](https://opentelemetry.io/docs/languages/sdk-configuration/otlp-exporter/) para ver la precedencia y las opciones por señal.

Si el exporter reporta fallos de conexión, revisa el DNS, el acceso a puertos de salida y la configuración del proxy desde el entorno donde corre la aplicación.

{#Check-Authentication-and-Service-Identity}
## Revisa la autenticación y la identidad del servicio

monoscope acepta la key del proyecto como atributo de recurso:

```sh
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"
export OTEL_SERVICE_NAME="checkout-api"
```

Otra opción es un header OTLP:

```sh
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=YOUR_API_KEY"
```

Pon los demás atributos de recurso en el mismo valor separado por comas. Por ejemplo:

```sh
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY,deployment.environment.name=staging,service.version=1.2.3"
```

Si el SDK configura el recurso por código, comprueba que conserva la API key y el nombre del servicio. El soporte de variables de entorno depende del SDK y de cómo se inicializa.

{#Traces-Arrive-but-Logs-or-Metrics-Do-Not}
## Llegan traces, pero no logs ni métricas

Los traces, los logs y las métricas usan providers y exporters de OpenTelemetry separados. Apuntar un exporter de traces a monoscope no genera las otras señales.

- Para los logs de la aplicación, configura el bridge o appender de logging y el exporter de logs.
- Para las métricas, configura el meter provider, los instrumentos y un metric reader que exporte.
- Para las métricas de hosts y contenedores, usa una [integración de infraestructura](/docs/sdks/infrastructure/).

`console.log` y la salida estándar normal no se convierten automáticamente en logs OTLP. La [guía de instrumentación de OpenTelemetry para JavaScript](https://opentelemetry.io/docs/languages/js/instrumentation/) muestra la configuración de cada señal por separado.

{#Framework-Requests-Are-Missing}
## Faltan las solicitudes del framework

Inicializa OpenTelemetry antes de importar las librerías que tiene que instrumentar. En Node.js, carga el punto de entrada de la instrumentación antes que Express, los clientes HTTP y los drivers de bases de datos. En Python, exporta las variables de entorno antes de iniciar `opentelemetry-instrument`.

Registra el middleware o el wrapper de rutas de monoscope para tu framework como indica su guía. Reinicia el proceso después de cambiar la configuración de arranque. Evita inicializar dos providers independientes para la misma señal.

Si las solicitudes HTTP funcionan pero faltan los jobs, instrumenta también el proceso worker. Un middleware HTTP no cubre un consumidor de colas separado.

{#Payloads-or-Identity-Are-Missing}
## Faltan payloads o la identidad

La captura de bodies es opcional. La identidad del usuario y del tenant sale de tu capa de autenticación. Consulta [Captura de datos e identidad](/docs/sdks/data-capture/) para ver la configuración y cómo verificarla.

Si un body llega vacío, comprueba que el SDK admite su content type. Luego revisa el orden del parser de bodies en la guía del framework. Un campo enmascarado no se puede recuperar de la telemetría guardada.

{#A-Trace-Stops-at-a-Service-Boundary}
## Un trace se corta entre servicios

Comprueba que el cliente saliente inyecta el contexto del trace y que el servicio que recibe lo extrae. Conserva los headers de propagación a través de los proxies. En las colas, usa la propagación de contexto de la instrumentación de mensajería.

No crees un span raíz nuevo para cada operación posterior. Inicia spans hijos desde la solicitud activa o desde el contexto extraído del mensaje.

{#Short-Lived-Processes-Lose-Spans}
## Los procesos de corta duración pierden spans

Los exporters por lotes guardan la telemetría en un buffer. Antes de que termine una CLI, un job o un worker, espera a que el provider termine su operación de flush o shutdown. Mantén el proceso vivo hasta que esa operación termine.

Un evento escrito justo antes de una salida forzada se puede perder. El shutdown no puede enviar los datos de un proceso que se mata sin oportunidad de limpieza.

{#Separate-the-CLI-from-the-Application}
## Separa la CLI de la aplicación

Con la [CLI instalada](/docs/ai/cli/install/), ejecuta:

```sh
monoscope auth status
monoscope send-event -m "integration-check"
```

En Explorer, busca el mensaje entre comillas:

```kql
"integration-check"
```

Si llega el evento de la CLI, investiga la configuración y la instrumentación de la aplicación. Si no llega ninguno, revisa la selección del proyecto, la key y la ruta de red de cada cliente.

Cuando pidas soporte, incluye el runtime, las versiones del SDK, el comando de arranque, el error del exporter sin datos sensibles y la hora de la prueba. Envía estos datos a [hello@monoscope.tech](mailto:hello@monoscope.tech).
