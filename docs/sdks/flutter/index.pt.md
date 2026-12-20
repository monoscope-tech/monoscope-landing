---
sourceHash: 9d67794bbe2f7a5cbc0dc3bfe751c3f14dacadbd
title: Flutter
ogTitle: Guia de integração do Flutter com OpenTelemetry para o monoscope
---

{#Flutter-Integration-Guide}
# Guia de integração do Flutter

O SDK [`monoscope_flutter`](https://pub.dev/packages/monoscope_flutter) adiciona **tracing com OpenTelemetry**, **reporte de erros e crashes** e **session replay** a apps Flutter. Ele conecta para você os três canais de erro do Flutter (framework, runtime do Dart, engine da plataforma) e os crashes nativos.

Se preferir não adicionar o SDK, [instrumente diretamente com OpenTelemetry](#Without-the-SDK).

```=html
<hr>
```

{#Prerequisites}
## Pré-requisitos

Você precisa de um projeto no monoscope e da API key dele. Se ainda não tiver, siga [Primeiros passos](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configure com seu agente de código

Seu agente de código pode adicionar a instrumentação para você. Instale as skills do monoscope e a CLI do monoscope:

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

Depois peça ao seu agente para instrumentar o projeto. No Claude Code, execute:

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

A skill usa a CLI para adicionar o SDK e para confirmar que os eventos estão chegando. Para fazer a configuração manualmente, siga os passos abaixo. Para falar com uma pessoa, [mande um e-mail](mailto:hello@monoscope.tech).

{#Installation}
## Instalação

```sh
flutter pub add monoscope_flutter
```

{#Quick-Start}
## Início rápido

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

`MonoscopeWidget` ativa o session replay. O tracing e o reporte de erros funcionam sem ele.

Para registrar as mudanças de rota, adicione o navigator observer:

```dart
MaterialApp(
  navigatorObservers: [MonoscopeNavigatorObserver()],
  home: const HomeScreen(),
)
```

Identifique o usuário a qualquer momento depois da inicialização:

```dart
Monoscope.instance?.setUser(
  const MonoscopeUser(id: 'user-123', email: 'user@example.com'),
);
```

Para verificar a configuração, defina `debug: true` em `MonoscopeConfig` e chame:

```dart
final ok = await Monoscope.instance!.test(); // true when the span was exported
```

Por padrão, o SDK envia para `https://otel.monoscopehq.com`. Todas as opções estão no [README do SDK](https://github.com/monoscope-tech/monoscope-flutter#configuration).

{#Without-the-SDK}
## Sem o SDK

Você também pode instrumentar um app Flutter (traces, chamadas HTTP e **erros não capturados**) conectando o pacote Dart [`opentelemetry_wk`](https://pub.dev/packages/opentelemetry_wk) diretamente ao endpoint OTLP do monoscope. O restante deste guia cobre esse caminho. O foco é o **rastreamento de erros**, que exige conectar três canais de erro: o framework Flutter, o runtime do Dart e a engine da plataforma. Se faltar qualquer um deles, metade dos seus crashes se perde sem aviso.

{#Manual-Installation}
### Instalação manual

Adicione os pacotes do OpenTelemetry ao seu `pubspec.yaml`:

```yaml
dependencies:
  opentelemetry_wk: ^0.18.11
  http: ^1.2.0
  stack_trace: ^1.11.0
```

Depois execute:

```sh
flutter pub get
```

O pacote `opentelemetry_wk` (antes publicado como `opentelemetry`) fala **OTLP/HTTP+protobuf**, então aponte o exporter para o endpoint OTLP/HTTP do monoscope, `https://otel.monoscopehq.com/v1/traces`.

{#Tracer-Setup}
## Configuração do tracer

Inicialize o tracer provider uma vez, antes de `runApp`. A **API key** do monoscope **é obrigatória** e é passada como um atributo de resource chamado `x-api-key` (a mesma convenção de todas as outras integrações OTel do monoscope; veja [PHP](/docs/sdks/php/laravel/), [Next.js](/docs/sdks/nodejs/nextjs/) e o [guia genérico de OpenTelemetry](/docs/sdks/opentelemetry/)). Assim, cada span exportado leva a chave, e o monoscope o encaminha para o seu projeto.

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
  <p><b>A API key vai junto no binário.</b> Qualquer pessoa que baixar o seu app pode extraí-la, então use uma <b>API key dedicada, só de ingestão</b>, nos builds mobile e faça a rotação dela separadamente das chaves do servidor.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-regular fa-circle-info"></i>
  <p><b>Precisa de um buffer estável?</b> Rode um OpenTelemetry Collector local na sua infraestrutura, aponte o seu app Flutter para ele e faça o collector encaminhar para <code>otel.monoscopehq.com:443</code> com a API key nos headers. Veja a <a href="/docs/sdks/opentelemetry/#Using-an-OTel-Collector-as-Proxy">seção sobre o collector como proxy</a> do guia genérico de OTel.</p>
</div>
```

{#Error-Tracking}
## Rastreamento de erros

O Flutter tem **três** canais de erro distintos. Você precisa conectar todos; caso contrário, crashes vindos de código nativo, falhas de build ou lacunas assíncronas somem sem deixar rastro.

{class="docs-table"}
:::
| Canal | Captura | Como conectar |
| ------- | ------- | ----------- |
| `FlutterError.onError` | Erros no pipeline de widget/build/render | Atribuído em `main()` |
| `PlatformDispatcher.instance.onError` | Erros assíncronos não capturados que sobem até a zona raiz (Dart 2.18+) | Atribuído em `main()` |
| `runZonedGuarded` | Erros assíncronos de código executado dentro da zona (use como rede de segurança) | Envolve `runApp` |
:::

{#Wire-all-three}
### Conecte os três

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
### Registrando o erro como span

Trate cada crash como um span de execução única com um evento de exceção. O monoscope mostra esses spans na visão **Issues** e os liga ao trace em que aconteceram.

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
### Crashes nativos (de plataforma)

`PlatformDispatcher.onError` **não** captura crashes dentro de código Kotlin/Swift: eles encerram o processo antes de o Dart vê-los. Se você também precisa capturar crashes nativos, combine esta configuração com um crash reporter de plataforma em cada lado e encaminhe o relatório via method channel para `_reportError` na próxima abertura do app.

{#HTTP-Instrumentation}
## Instrumentação HTTP

O pacote `opentelemetry_wk` **não** inclui um wrapper de cliente HTTP: você envolve cada requisição em um span manualmente e injeta os headers W3C trace-context usando o propagator do pacote. Uma pequena subclasse de `BaseClient` tira isso dos seus pontos de chamada:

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

Use como um `http.Client` normal:

```dart
final httpClient = TracedClient(http.Client());
final res = await httpClient.get(Uri.parse('https://api.example.com/users/1'));
```

Para o **Dio**, adicione um `Interceptor` que chama `tracer.startSpan` em `onRequest`, encerra o span em `onResponse` / `onError` e usa o mesmo `W3CTraceContextPropagator` para injetar os headers em `options.headers`.

{#Manual-Spans}
## Spans manuais

Para as operações de negócio que importam para você (checkout, sincronização, upload de arquivos), envolva o trabalho em um span para que o contexto do erro apareça junto com a operação que falhou, e não isolado:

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
## Identificando usuários

Anexe o usuário atual como atributos de span para poder filtrar erros e traces por usuário:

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

Para uma abordagem no app inteiro, escreva um pequeno `SpanProcessor` que lê o usuário atual de um singleton e adiciona os atributos em `onStart`.

{#Flushing-on-Background-Shutdown}
## Envio ao ir para segundo plano / encerrar

Apps mobile são encerrados de forma abrupta. O `BatchSpanProcessor` envia os spans em um timer: se o app sair rápido, você perde os spans em buffer, **incluindo o crash que acabou de reportar**. Force o envio sempre que o app for para segundo plano:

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

Registre isso uma vez, depois de `runApp`:

```dart
WidgetsBinding.instance.addObserver(_LifecycleObserver());
```

{#Verification}
## Verificação

1. Execute o app em modo debug com o tracer inicializado.
2. Provoque um crash proposital para confirmar que o rastreamento de erros está conectado:

   ```dart
   ElevatedButton(
     onPressed: () => throw StateError('test crash'),
     child: const Text('Crash me'),
   )
   ```

3. Toque no botão e depois mande o app para segundo plano para enviar os spans.
4. Abra o [dashboard do monoscope](https://app.monoscope.tech). Você deve ver o span `flutter.error` no **Explorer** e uma entrada correspondente em **Issues**, com `exception.type = StateError` e o stack trace resumido.

```=html
<div class="callout">
  <i class="fa-solid fa-envelope"></i>
  <p>Quer um SDK nativo de Flutter com auto-instrumentação, rastreamento de navegação e session replay? <a href="mailto:hello@monoscope.tech">Mande um e-mail</a>. Priorizamos de acordo com a demanda.</p>
</div>
```

{#Next-Steps}
## Próximos passos

- Envie algumas requisições para a sua aplicação. Depois abra o **Explorer** no [monoscope](https://app.monoscope.tech) para ver as requisições, os logs e os traces.
- [Conheça o dashboard](/docs/dashboard/): issues, monitores, dashboards e o catálogo de APIs.
- [Investigue pelo terminal ou pelo seu agente](/docs/ai/) com a CLI, as skills e o servidor MCP.
