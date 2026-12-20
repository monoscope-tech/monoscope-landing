---
sourceHash: 9d67794bbe2f7a5cbc0dc3bfe751c3f14dacadbd
title: "Flutter"
ogTitle: "Guide d’intégration OpenTelemetry pour Flutter avec monoscope"
---


{#Flutter-Integration-Guide}
# Guide d’intégration Flutter

Le SDK [`monoscope_flutter`](https://pub.dev/packages/monoscope_flutter) ajoute le **tracing OpenTelemetry**, le **signalement des erreurs et des crashs** et le **session replay** aux applications Flutter. Il se branche pour vous sur les trois canaux d’erreur de Flutter (framework, runtime Dart, moteur de la plateforme) et sur les crashs natifs.

Si vous préférez ne pas ajouter le SDK, [instrumentez directement avec OpenTelemetry](#Without-the-SDK).

```=html
<hr>
```

{#Prerequisites}
## Prérequis

Il vous faut un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Set-Up-With-Your-Coding-Agent}
## Configurer avec votre agent de code

Votre agent de code peut ajouter l’instrumentation à votre place. Installez les skills monoscope et la CLI monoscope :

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

Demandez ensuite à votre agent d’instrumenter le projet. Dans Claude Code, lancez :

```
/monoscope-skills:instrument Add OpenTelemetry for monoscope to this project
```

Le skill utilise la CLI pour ajouter le SDK et vérifier que les événements arrivent. Pour faire la configuration à la main, suivez les étapes ci-dessous. Pour l’aide d’une personne, [écrivez-nous](mailto:hello@monoscope.tech).

{#Installation}
## Installation

```sh
flutter pub add monoscope_flutter
```

{#Quick-Start}
## Démarrage rapide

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

`MonoscopeWidget` active le session replay. Le tracing et le signalement des erreurs fonctionnent sans lui.

Pour enregistrer les changements de route, ajoutez l’observer du navigator :

```dart
MaterialApp(
  navigatorObservers: [MonoscopeNavigatorObserver()],
  home: const HomeScreen(),
)
```

Identifiez l’utilisateur à tout moment après le démarrage :

```dart
Monoscope.instance?.setUser(
  const MonoscopeUser(id: 'user-123', email: 'user@example.com'),
);
```

Pour vérifier la configuration, mettez `debug: true` dans `MonoscopeConfig` et appelez :

```dart
final ok = await Monoscope.instance!.test(); // true when the span was exported
```

Par défaut, le SDK envoie vers `https://otel.monoscopehq.com`. Toutes les options sont dans le [README du SDK](https://github.com/monoscope-tech/monoscope-flutter#configuration).

{#Without-the-SDK}
## Sans le SDK

Vous pouvez aussi instrumenter une application Flutter (traces, appels HTTP et **erreurs non interceptées**) en reliant directement le package Dart [`opentelemetry_wk`](https://pub.dev/packages/opentelemetry_wk) à l’endpoint OTLP de monoscope. La suite de ce guide couvre cette approche. Elle se concentre sur le **suivi des erreurs**, qui demande de se brancher sur trois canaux d’erreur : le framework Flutter, le runtime Dart et le moteur de la plateforme. Oubliez-en un seul et vous perdrez la moitié de vos crashs sans le savoir.

{#Manual-Installation}
### Installation manuelle

Ajoutez les packages OpenTelemetry à votre `pubspec.yaml` :

```yaml
dependencies:
  opentelemetry_wk: ^0.18.11
  http: ^1.2.0
  stack_trace: ^1.11.0
```

Puis lancez :

```sh
flutter pub get
```

Le package `opentelemetry_wk` (publié auparavant sous le nom `opentelemetry`) parle **OTLP/HTTP+protobuf** : pointez donc l’exporter vers l’endpoint OTLP/HTTP de monoscope, `https://otel.monoscopehq.com/v1/traces`.

{#Tracer-Setup}
## Configuration du tracer

Initialisez le tracer provider une seule fois, avant `runApp`. La **clé d’API** monoscope **est obligatoire** et se transmet comme attribut de ressource nommé `x-api-key` (la même convention que toutes les autres intégrations OTel de monoscope : voir [PHP](/docs/sdks/php/laravel/), [Next.js](/docs/sdks/nodejs/nextjs/) et le [guide OpenTelemetry générique](/docs/sdks/opentelemetry/)). Chaque span exporté porte alors la clé, et monoscope l’achemine vers votre projet.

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
  <p><b>La clé d’API est livrée dans le binaire.</b> Toute personne qui télécharge votre application peut l’extraire : utilisez donc une <b>clé d’API dédiée, limitée à l’ingestion</b> pour les builds mobiles, et faites-la tourner indépendamment de vos clés serveur.</p>
</div>
```

```=html
<div class="callout">
  <i class="fa-regular fa-circle-info"></i>
  <p><b>Besoin d’un buffer stable ?</b> Faites tourner un OpenTelemetry Collector local sur votre infrastructure, pointez votre application Flutter vers lui et laissez le collector transmettre à <code>otel.monoscopehq.com:443</code> avec la clé d’API dans les en-têtes. Voir la <a href="/docs/sdks/opentelemetry/#Using-an-OTel-Collector-as-Proxy">section sur le collector utilisé comme proxy</a> du guide OTel générique.</p>
</div>
```

{#Error-Tracking}
## Suivi des erreurs

Flutter a **trois** canaux d’erreur distincts. Vous devez vous brancher sur les trois, sinon les crashs du code natif, les échecs de build ou les trous dans le code asynchrone disparaissent sans laisser de trace.

{class="docs-table"}
:::
| Canal | Ce qu’il intercepte | Comment s’y brancher |
| ------- | ------- | ----------- |
| `FlutterError.onError` | Erreurs du pipeline widget/build/render | Assigné dans `main()` |
| `PlatformDispatcher.instance.onError` | Erreurs asynchrones non interceptées qui remontent jusqu’à la zone racine (Dart 2.18+) | Assigné dans `main()` |
| `runZonedGuarded` | Erreurs asynchrones du code exécuté dans la zone (filet de sécurité) | Enveloppe `runApp` |
:::

{#Wire-all-three}
### Brancher les trois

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
### Enregistrer l’erreur comme span

Traitez chaque crash comme un span ponctuel avec un événement d’exception. monoscope les affiche dans la vue **Issues** et les relie à la trace dans laquelle ils se sont produits.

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
### Crashs natifs (plateforme)

`PlatformDispatcher.onError` n’intercepte **pas** les crashs dans le code Kotlin/Swift : ils terminent le processus avant que Dart ne les voie. Si vous avez aussi besoin de capturer les crashs natifs, associez cette configuration à un outil de signalement des crashs natif de chaque côté, et transmettez le rapport via un method channel à `_reportError` au lancement suivant.

{#HTTP-Instrumentation}
## Instrumentation HTTP

Le package `opentelemetry_wk` ne fournit **pas** de wrapper de client HTTP : vous enveloppez vous-même chaque requête dans un span et injectez les en-têtes W3C trace-context avec le propagator du package. Une petite sous-classe de `BaseClient` garde ce code hors de vos points d’appel :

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

Utilisez-le comme un `http.Client` normal :

```dart
final httpClient = TracedClient(http.Client());
final res = await httpClient.get(Uri.parse('https://api.example.com/users/1'));
```

Pour **Dio**, ajoutez un `Interceptor` qui appelle `tracer.startSpan` dans `onRequest`, termine le span dans `onResponse` / `onError` et utilise le même `W3CTraceContextPropagator` pour injecter les en-têtes dans `options.headers`.

{#Manual-Spans}
## Spans manuels

Pour les opérations métier qui comptent (checkout, synchronisation, upload de fichier), enveloppez le travail dans un span pour que le contexte de l’erreur apparaisse à côté de l’opération en échec, et non isolé :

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
## Identifier les utilisateurs

Ajoutez l’utilisateur courant comme attributs de span pour pouvoir filtrer les erreurs et les traces par utilisateur :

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

Pour une approche à l’échelle de l’application, écrivez un petit `SpanProcessor` qui lit l’utilisateur courant depuis un singleton et ajoute les attributs dans `onStart`.

{#Flushing-on-Background-Shutdown}
## Vider les spans en arrière-plan et à l’arrêt

Les applications mobiles sont tuées brutalement. Le `BatchSpanProcessor` vide sa file à intervalles réguliers : si l’application se ferme vite, vous perdez les spans en mémoire tampon, **y compris le crash que vous venez de signaler**. Forcez un flush chaque fois que l’application passe en arrière-plan :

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

Enregistrez-le une fois après `runApp` :

```dart
WidgetsBinding.instance.addObserver(_LifecycleObserver());
```

{#Verification}
## Vérification

1. Lancez l’application en mode debug avec le tracer initialisé.
2. Déclenchez volontairement un crash pour confirmer que le suivi des erreurs est branché :

   ```dart
   ElevatedButton(
     onPressed: () => throw StateError('test crash'),
     child: const Text('Crash me'),
   )
   ```

3. Appuyez sur le bouton, puis passez l’application en arrière-plan pour vider les spans.
4. Ouvrez le [dashboard monoscope](https://app.monoscope.tech) : vous devriez voir le span `flutter.error` dans **Explorer** et une entrée correspondante dans **Issues**, avec `exception.type = StateError` et la stack trace abrégée.

```=html
<div class="callout">
  <i class="fa-solid fa-envelope"></i>
  <p>Vous voulez un SDK Flutter natif avec auto-instrumentation, suivi de la navigation et session replay ? <a href="mailto:hello@monoscope.tech">Écrivez-nous</a> : nous fixons nos priorités selon la demande.</p>
</div>
```

{#Next-Steps}
## Étapes suivantes

- Envoyez quelques requêtes à votre application. Ouvrez ensuite **Explorer** dans [monoscope](https://app.monoscope.tech) pour voir les requêtes, les logs et les traces.
- [Prenez en main le dashboard](/docs/dashboard/) : issues, monitors, dashboards et catalogue d’API.
- [Enquêtez depuis votre terminal ou votre agent](/docs/ai/) avec la CLI, les skills et le serveur MCP.
