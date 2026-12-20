---
sourceHash: 9d67794bbe2f7a5cbc0dc3bfe751c3f14dacadbd
title: Flutter
ogTitle: Guía de integración de Flutter con OpenTelemetry para monoscope
---

{#Flutter-Integration-Guide}
# Guía de integración de Flutter

El SDK [`monoscope_flutter`](https://pub.dev/packages/monoscope_flutter) añade **tracing con OpenTelemetry**, **reporte de errores y crashes** y **session replay** a las apps de Flutter. Se engancha a los tres canales de errores de Flutter (framework, runtime de Dart y motor de la plataforma) y a los crashes nativos por ti.

Si prefieres no añadir el SDK, [instrumenta directamente con OpenTelemetry](#Without-the-SDK).

```=html
<hr>
```

{#Prerequisites}
## Requisitos previos

Necesitas un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configúralo con tu agente de programación

Tu agente de programación puede añadir la instrumentación por ti. Instala las skills de monoscope y el CLI de monoscope:

```sh
# Claude Code
claude plugin marketplace add monoscope-tech/skills
claude plugin install monoscope-skills@monoscope-skills

# Cursor, Codex, Cline and other agents
npx skills add monoscope-tech/skills

# monoscope CLI
curl https://monoscopehq.com/install.sh | sh
monoscope auth login
```

Después pide a tu agente que instrumente el proyecto. En Claude Code, ejecuta:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

La skill usa el CLI para añadir el SDK y comprobar que los eventos llegan. Para hacer la configuración a mano, sigue los pasos de abajo. Si prefieres la ayuda de una persona, [escríbenos](mailto:hello@monoscope.tech).

{#Installation}
## Instalación

```sh
flutter pub add monoscope_flutter
```

{#Quick-Start}
## Inicio rápido

```dart
import 'package:flutter/material.dart';
import 'package:monoscope_flutter/monoscope_flutter.dart';

Future<void> main() async {
  await Monoscope.start(
    const MonoscopeConfig(apiKey: 'YOUR_API_KEY'),
  );

  runApp(const MonoscopeWidget(child: MyApp()));
}
```

`MonoscopeWidget` activa el session replay. El tracing y el reporte de errores funcionan sin él.

Para registrar los cambios de ruta, añade el navigator observer:

```dart
MaterialApp(
  navigatorObservers: [MonoscopeNavigatorObserver()],
  home: const HomeScreen(),
)
```

Identifica al usuario en cualquier momento después del arranque:

```dart
Monoscope.instance?.setUser(
  const MonoscopeUser(id: 'user-123', email: 'user@example.com'),
);
```

Para verificar la configuración, pon `debug: true` en `MonoscopeConfig` y llama a:

```dart
final ok = await Monoscope.instance!.test(); // true when the span was exported
```

Por defecto, el SDK envía los datos a `https://otel.monoscopehq.com`. Todas las opciones están en el [README del SDK](https://github.com/monoscope-tech/monoscope-flutter#configuration).

{#Without-the-SDK}
## Sin el SDK

También puedes instrumentar una app de Flutter (traces, llamadas HTTP y **errores no capturados**) conectando el paquete de Dart [`opentelemetry_wk`](https://pub.dev/packages/opentelemetry_wk) directamente al endpoint OTLP de monoscope. El resto de esta guía cubre esa vía. Se centra en el **seguimiento de errores**, que requiere engancharse a tres canales de errores: el framework de Flutter, el runtime de Dart y el motor de la plataforma. Si te falta uno, perderás la mitad de tus crashes sin enterarte.

{#Manual-Installation}
### Instalación manual

Añade los paquetes de OpenTelemetry a tu `pubspec.yaml`:

```yaml
dependencies:
  opentelemetry_wk: ^0.18.11
  http: ^1.2.0
  stack_trace: ^1.11.0
```

Después ejecuta:

```sh
flutter pub get
```

El paquete `opentelemetry_wk` (antes publicado como `opentelemetry`) habla **OTLP/HTTP+protobuf**, así que apunta el exporter al endpoint OTLP/HTTP de monoscope, `https://otel.monoscopehq.com/v1/traces`.

{#Tracer-Setup}
## Configuración del tracer

Inicializa el tracer provider una sola vez, antes de `runApp`. La **API key** de monoscope **es obligatoria** y se pasa como atributo de recurso llamado `x-api-key` (la misma convención que usan todas las demás integraciones de OTel con monoscope; consulta [PHP](/docs/sdks/php/laravel/), [Next.js](/docs/sdks/nodejs/nextjs/) y la [guía genérica de OpenTelemetry](/docs/sdks/opentelemetry/)). Así, cada span exportado lleva la clave y monoscope lo envía a tu proyecto.

```dart
import 'package:flutter/foundation.dart';
import 'package:opentelemetry_wk/api.dart' as otel_api;
import 'package:opentelemetry_wk/sdk.dart' as otel_sdk;

late final otel_api.Tracer tracer;
late final otel_sdk.TracerProviderBase tracerProvider;

void initTelemetry() {
  // OTLP/HTTP+protobuf endpoint. Note the /v1/traces path.
  final exporter = otel_sdk.CollectorExporter(
    Uri.parse('https://otel.monoscopehq.com/v1/traces'),
  );

  final provider = otel_sdk.TracerProviderBase(
    processors: [otel_sdk.BatchSpanProcessor(exporter)],
    resource: otel_sdk.Resource([
      // Required by monoscope to attribute spans to your project.
      otel_api.Attribute.fromString('x-api-key', 'YOUR_API_KEY'),
      otel_api.Attribute.fromString('service.name', 'my-flutter-app'),
      otel_api.Attribute.fromString(
        'service.version',
        const String.fromEnvironment('APP_VERSION', defaultValue: 'dev'),
      ),
      otel_api.Attribute.fromString(
        'deployment.environment',
        kReleaseMode ? 'production' : 'development',
      ),
    ]),
  );

  otel_api.registerGlobalTracerProvider(provider);
  tracerProvider = provider;
  tracer = provider.getTracer('my-flutter-app');
}
```

```=html
<div class="callout">
  <i class="fa-regular fa-lightbulb"></i>
  <p><b>La API key va dentro del binario.</b> Cualquiera que descargue tu app puede extraerla, así que usa una <b>API key dedicada y solo de ingesta</b> para las builds móviles y rótala con independencia de las claves de tus servidores.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-regular fa-circle-info"></i>
  <p><b>¿Necesitas un buffer estable?</b> Ejecuta un OpenTelemetry Collector local en tu infraestructura, apunta tu app de Flutter a él y haz que el collector reenvíe a <code>otel.monoscopehq.com:443</code> con la API key en los headers. Consulta la <a href="/docs/sdks/opentelemetry/#Using-an-OTel-Collector-as-Proxy">sección del collector como proxy</a> de la guía genérica de OTel.</p>
</div>
```

{#Error-Tracking}
## Seguimiento de errores

Flutter tiene **tres** canales de errores distintos. Debes engancharte a todos; si no, los crashes del código nativo, los fallos de build o los huecos asíncronos desaparecen sin dejar rastro.

{class="docs-table"}
:::
| Canal | Qué captura | Cómo engancharlo |
| ------- | ------- | ----------- |
| `FlutterError.onError` | Errores en el pipeline de widgets/build/render | Se asigna en `main()` |
| `PlatformDispatcher.instance.onError` | Errores asíncronos no capturados que suben hasta la zona raíz (Dart 2.18+) | Se asigna en `main()` |
| `runZonedGuarded` | Errores asíncronos del código que se ejecuta dentro de la zona (úsalo como red de seguridad) | Envuelve `runApp` |
:::

{#Wire-all-three}
### Conecta los tres

```dart
import 'dart:async';
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:opentelemetry_wk/api.dart' as otel_api;
import 'package:stack_trace/stack_trace.dart';

void main() {
  runZonedGuarded<Future<void>>(() async {
    WidgetsFlutterBinding.ensureInitialized();
    initTelemetry();

    // 1. Flutter framework errors (build, layout, paint, gestures)
    FlutterError.onError = (FlutterErrorDetails details) {
      FlutterError.presentError(details); // keep red-screen / console output
      _reportError(
        details.exception,
        details.stack ?? StackTrace.current,
        library: details.library,
        context: details.context?.toString(),
      );
    };

    // 2. Uncaught async errors at the engine boundary
    PlatformDispatcher.instance.onError = (error, stack) {
      _reportError(error, stack);
      return true; // mark as handled so the engine doesn't terminate
    };

    runApp(const MyApp());
  }, (error, stack) {
    // 3. Backstop for anything that escapes the zone
    _reportError(error, stack);
  });
}
```

{#Recording-the-error-as-a-span}
### Registra el error como un span

Trata cada crash como un span de una sola vez con un evento de excepción. monoscope los muestra en la vista **Issues** y los enlaza con el trace en el que ocurrieron.

```dart
void _reportError(
  Object error,
  StackTrace stack, {
  String? library,
  String? context,
}) {
  final span = tracer.startSpan('flutter.error');
  try {
    span.setStatus(otel_api.StatusCode.error, error.toString());
    span.setAttributes([
      otel_api.Attribute.fromString('exception.type', error.runtimeType.toString()),
      otel_api.Attribute.fromString('exception.message', error.toString()),
      // Trace.from(...).terse strips Flutter framework frames so the top of
      // the stack is your code, not the rendering pipeline.
      otel_api.Attribute.fromString(
        'exception.stacktrace',
        Trace.from(stack).terse.toString(),
      ),
      if (library != null)
        otel_api.Attribute.fromString('flutter.library', library),
      if (context != null)
        otel_api.Attribute.fromString('flutter.context', context),
    ]);
    span.addEvent('exception', attributes: [
      otel_api.Attribute.fromString('exception.type', error.runtimeType.toString()),
      otel_api.Attribute.fromString('exception.message', error.toString()),
    ]);
  } finally {
    span.end();
  }
}
```

{#Native-platform-crashes}
### Crashes nativos (de la plataforma)

`PlatformDispatcher.onError` **no** captura los crashes dentro del código Kotlin/Swift: esos terminan el proceso antes de que Dart los vea. Si también necesitas capturar crashes nativos, combina esta configuración con un reporter de crashes de la plataforma en cada lado y reenvía el reporte a `_reportError` mediante un method channel en el siguiente arranque.

{#HTTP-Instrumentation}
## Instrumentación HTTP

El paquete `opentelemetry_wk` **no** incluye un wrapper para el cliente HTTP: envuelves cada solicitud en un span a mano e inyectas los headers de contexto de trace W3C con el propagator del paquete. Una pequeña subclase de `BaseClient` mantiene esto fuera de tus llamadas:

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:opentelemetry_wk/api.dart' as otel_api;

class _HeaderSetter implements otel_api.TextMapSetter<Map<String, String>> {
  @override
  void set(Map<String, String> carrier, String key, String value) =>
      carrier[key] = value;
}

class TracedClient extends http.BaseClient {
  TracedClient(this._inner);
  final http.Client _inner;
  static final _propagator = otel_api.W3CTraceContextPropagator();

  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) async {
    final span = tracer.startSpan('HTTP ${request.method}', attributes: [
      otel_api.Attribute.fromString('http.method', request.method),
      otel_api.Attribute.fromString('http.url', request.url.toString()),
    ]);
    try {
      // Inject traceparent / tracestate so the backend span links up.
      _propagator.inject(
        otel_api.contextWithSpan(otel_api.Context.current, span),
        request.headers,
        _HeaderSetter(),
      );
      final res = await _inner.send(request);
      span.setAttributes([
        otel_api.Attribute.fromInt('http.status_code', res.statusCode),
      ]);
      if (res.statusCode >= 400) {
        span.setStatus(otel_api.StatusCode.error, 'HTTP ${res.statusCode}');
      }
      return res;
    } catch (e, st) {
      span.recordException(e, stackTrace: st);
      span.setStatus(otel_api.StatusCode.error, e.toString());
      rethrow;
    } finally {
      span.end();
    }
  }
}
```

Úsala como un `http.Client` normal:

```dart
final httpClient = TracedClient(http.Client());
final res = await httpClient.get(Uri.parse('https://api.example.com/users/1'));
```

Con **Dio**, añade un `Interceptor` que llame a `tracer.startSpan` en `onRequest`, lo termine en `onResponse` / `onError` y use el mismo `W3CTraceContextPropagator` para inyectar los headers en `options.headers`.

{#Manual-Spans}
## Spans manuales

Para las operaciones de negocio que te importan (checkout, sincronización, subida de archivos), envuelve el trabajo en un span para que el contexto del error aparezca junto a la operación fallida, no de forma aislada:

```dart
Future<void> submitOrder(Order order) async {
  final span = tracer.startSpan('checkout.submit');
  try {
    span.setAttributes([
      otel_api.Attribute.fromString('order.id', order.id),
      otel_api.Attribute.fromInt('order.items', order.items.length),
    ]);
    await api.placeOrder(order);
  } catch (e, st) {
    span.setStatus(otel_api.StatusCode.error, e.toString());
    span.recordException(e, stackTrace: st);
    rethrow;
  } finally {
    span.end();
  }
}
```

{#Identifying-Users}
## Identifica a los usuarios

Adjunta el usuario actual como atributos del span para poder filtrar errores y traces por usuario:

```dart
void setUser({required String id, String? email}) {
  final attrs = [
    otel_api.Attribute.fromString('user.id', id),
    if (email != null) otel_api.Attribute.fromString('user.email', email),
  ];
  // Apply on every new span via a span processor, or set on each
  // top-level span you create after login.
}
```

Para hacerlo en toda la app, escribe un pequeño `SpanProcessor` que lea el usuario actual de un singleton y añada los atributos en `onStart`.

{#Flushing-on-Background-Shutdown}
## Envía los spans pendientes al pasar a segundo plano o al cerrar

Las apps móviles se cierran de golpe. El `BatchSpanProcessor` envía los spans con un temporizador: si la app sale rápido, pierdes los spans en buffer, **incluido el crash que acabas de reportar**. Fuerza el envío cada vez que la app pase a segundo plano:

```dart
class _LifecycleObserver with WidgetsBindingObserver {
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused ||
        state == AppLifecycleState.detached) {
      // Starts the export of buffered spans. It does not wait for delivery.
      tracerProvider.forceFlush();
    }
  }
}
```

Regístralo una vez después de `runApp`:

```dart
WidgetsBinding.instance.addObserver(_LifecycleObserver());
```

{#Verification}
## Verificación

1. Ejecuta la app en modo debug con el tracer inicializado.
2. Provoca un crash a propósito para confirmar que el seguimiento de errores está conectado:

   ```dart
   ElevatedButton(
     onPressed: () => throw StateError('test crash'),
     child: const Text('Crash me'),
   )
   ```

3. Toca el botón y después envía la app a segundo plano para que se envíen los spans.
4. Abre el [dashboard de monoscope](https://app.monoscope.tech). Deberías ver el span `flutter.error` en **Explorer** y la entrada correspondiente en **Issues**, con `exception.type = StateError` y el stack trace resumido.

```=html
<div class="callout">
  <i class="fa-solid fa-envelope"></i>
  <p>¿Quieres un SDK nativo de Flutter con instrumentación automática, seguimiento de la navegación y session replay? <a href="mailto:hello@monoscope.tech">Escríbenos</a>: priorizamos según la demanda.</p>
</div>
```

{#Next-Steps}
## Próximos pasos

- Envía algunas solicitudes a tu aplicación. Después abre **Explorer** en [monoscope](https://app.monoscope.tech) para ver las solicitudes, los logs y los traces.
- [Oriéntate en el dashboard](/docs/dashboard/): issues, monitores, dashboards y el API catalog.
- [Investiga desde tu terminal o tu agente](/docs/ai/) con el CLI, las skills y el servidor MCP.
