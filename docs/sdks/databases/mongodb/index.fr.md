---
sourceHash: a1f1d424d74f2e64fae0aa556a2286f37f53e0ba
title: "Intégrer monoscope avec MongoDB"
ogTitle: "Surveiller les opérations de base de données MongoDB avec monoscope et OpenTelemetry"
---

{#Integrating-monoscope-with-MongoDB}
# Intégrer monoscope avec MongoDB

Ce guide montre comment intégrer monoscope aux opérations de base de données MongoDB avec OpenTelemetry pour suivre les performances et repérer les problèmes.

{#Prerequisites}
## Prérequis

- Une base de données MongoDB (locale ou Atlas)
- Une application cliente MongoDB
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Setting-Up-OpenTelemetry-for-MongoDB}
## Configurer OpenTelemetry pour MongoDB

{#1-Configure-Environment-Variables}
### 1. Configurer les variables d’environnement

Définissez les variables d’environnement OpenTelemetry dans l’environnement de votre application :

```bash
# Specifies the endpoint URL for the OpenTelemetry collector
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"

# Specifies the name of the service
export OTEL_SERVICE_NAME="mongodb-service"

# Adds your API KEY to the resource
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"

# Specifies the protocol to use for the OpenTelemetry exporter
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
```

Remplacez `YOUR_API_KEY` par la clé de votre projet monoscope.

{#2-Instrument-MongoDB-Client}
### 2. Instrumenter le client MongoDB

Voici des exemples d’instrumentation de MongoDB avec OpenTelemetry dans plusieurs langages :

{#Nodejs-Example-using-MongoDB-Native-Driver}
#### Exemple Node.js (avec le driver natif MongoDB)

```javascript
const { MongoClient } = require('mongodb');
const opentelemetry = require('@opentelemetry/api');

const tracer = opentelemetry.trace.getTracer('mongodb-instrumentation');
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);
const dbName = 'myproject';

async function findDocuments(collection, query = {}) {
  const span = tracer.startSpan('mongodb.query');
  
  try {
    span.setAttribute('db.system', 'mongodb');
    span.setAttribute('db.name', dbName);
    span.setAttribute('db.operation', 'find');
    span.setAttribute('db.mongodb.collection', collection);
    span.setAttribute('db.statement', JSON.stringify(query));
    
    await client.connect();
    const db = client.db(dbName);
    const coll = db.collection(collection);
    
    const documents = await coll.find(query).toArray();
    
    span.setAttribute('db.result_count', documents.length);
    return documents;
  } catch (error) {
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}

async function insertDocument(collection, document) {
  const span = tracer.startSpan('mongodb.insert');
  
  try {
    span.setAttribute('db.system', 'mongodb');
    span.setAttribute('db.name', dbName);
    span.setAttribute('db.operation', 'insert');
    span.setAttribute('db.mongodb.collection', collection);
    
    await client.connect();
    const db = client.db(dbName);
    const coll = db.collection(collection);
    
    const result = await coll.insertOne(document);
    
    span.setAttribute('db.mongodb.inserted_id', result.insertedId.toString());
    return result;
  } catch (error) {
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}
```

{#Java-Example-using-MongoDB-Java-Driver}
#### Exemple Java (avec le driver Java MongoDB)

```java
import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import org.bson.Document;

import java.util.ArrayList;
import java.util.List;

public class MongoDBExample {
    private final Tracer tracer = GlobalOpenTelemetry.getTracer("mongodb-instrumentation");
    private final MongoClient mongoClient = MongoClients.create("mongodb://localhost:27017");
    private final MongoDatabase database = mongoClient.getDatabase("myproject");

    public List<Document> findDocuments(String collectionName, Document query) {
        Span span = tracer.spanBuilder("mongodb.query").startSpan();
        try {
            span.setAttribute("db.system", "mongodb");
            span.setAttribute("db.name", "myproject");
            span.setAttribute("db.operation", "find");
            span.setAttribute("db.mongodb.collection", collectionName);
            span.setAttribute("db.statement", query.toJson());
            
            MongoCollection<Document> collection = database.getCollection(collectionName);
            List<Document> documents = new ArrayList<>();
            
            collection.find(query).into(documents);
            
            span.setAttribute("db.result_count", documents.size());
            return documents;
        } catch (Exception e) {
            span.recordException(e);
            throw e;
        } finally {
            span.end();
        }
    }

    public void insertDocument(String collectionName, Document document) {
        Span span = tracer.spanBuilder("mongodb.insert").startSpan();
        try {
            span.setAttribute("db.system", "mongodb");
            span.setAttribute("db.name", "myproject");
            span.setAttribute("db.operation", "insert");
            span.setAttribute("db.mongodb.collection", collectionName);
            
            MongoCollection<Document> collection = database.getCollection(collectionName);
            collection.insertOne(document);
            
            span.setAttribute("db.mongodb.inserted_id", document.getObjectId("_id").toString());
        } catch (Exception e) {
            span.recordException(e);
            throw e;
        } finally {
            span.end();
        }
    }
}
```

{#3-Using-OpenTelemetry-Auto-Instrumentation-Libraries}
### 3. Utiliser les bibliothèques d’auto-instrumentation OpenTelemetry

Pour une intégration plus simple, vous pouvez utiliser des bibliothèques d’auto-instrumentation :

{#Nodejs-Auto-Instrumentation}
#### Auto-instrumentation Node.js

1. Installez les packages nécessaires :

```bash
npm install @opentelemetry/sdk-node @opentelemetry/resources @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-proto
```

2. Configurez l’auto-instrumentation dans votre application :

```javascript
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-proto');
const { resourceFromAttributes } = require('@opentelemetry/resources');

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: 'https://otel.monoscopehq.com/v1/traces',
  }),
  instrumentations: [getNodeAutoInstrumentations()],
  resource: resourceFromAttributes({
    'x-api-key': 'YOUR_API_KEY',
    'service.name': 'mongodb-service',
  }),
});

// Initialize the SDK before importing MongoDB
sdk.start();

// Now it's safe to import and use MongoDB
const { MongoClient } = require('mongodb');
```

{#Java-Auto-Instrumentation-using-Java-Agent}
#### Auto-instrumentation Java (avec l’agent Java)

1. Téléchargez l’agent Java OpenTelemetry :

```bash
wget https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

2. Lancez votre application avec l’agent :

```bash
java -javaagent:path/to/opentelemetry-javaagent.jar \
     -Dotel.service.name=mongodb-service \
     -Dotel.exporter.otlp.endpoint=https://otel.monoscopehq.com \
     -Dotel.exporter.otlp.protocol=grpc \
     -Dotel.resource.attributes=x-api-key=YOUR_API_KEY \
     -jar your-application.jar
```

```=html
<hr>
```

{#Advanced-MongoDB-Monitoring}
## Surveillance avancée de MongoDB

{#Tracking-Slow-Queries}
### Suivre les requêtes lentes

Pour suivre les requêtes lentes, vous pouvez activer le profiler de MongoDB :

```javascript
const enableProfiling = async () => {
  const span = tracer.startSpan('mongodb.profiler.enable');
  try {
    const db = client.db(dbName);
    // Set profiling level: 0 = off, 1 = slow queries, 2 = all
    await db.command({ profile: 1, slowms: 100 });
    
    // Schedule a check for slow queries
    setInterval(checkSlowQueries, 60000);
  } catch (error) {
    span.recordException(error);
  } finally {
    span.end();
  }
};

const checkSlowQueries = async () => {
  const span = tracer.startSpan('mongodb.profiler.check');
  try {
    const db = client.db(dbName);
    const slowQueries = await db.collection('system.profile').find({}).toArray();
    
    for (const query of slowQueries) {
      const querySpan = tracer.startSpan('mongodb.slow_query');
      querySpan.setAttribute('db.mongodb.operation', query.op);
      querySpan.setAttribute('db.mongodb.collection', query.ns.split('.').pop());
      querySpan.setAttribute('db.mongodb.query', JSON.stringify(query.query || query.command));
      querySpan.setAttribute('db.mongodb.execution_time_ms', query.millis);
      querySpan.setAttribute('db.mongodb.scanned_objects', query.nscanned || 0);
      querySpan.setAttribute('db.mongodb.returned_objects', query.nreturned || 0);
      querySpan.end();
    }
  } catch (error) {
    span.recordException(error);
  } finally {
    span.end();
  }
};
```

{#Monitoring-MongoDB-Server-Stats}
### Surveiller les statistiques du serveur MongoDB

```javascript
const collectServerStats = async () => {
  const span = tracer.startSpan('mongodb.server_stats');
  try {
    const db = client.db('admin');
    const stats = await db.command({ serverStatus: 1 });
    
    // Record key metrics
    span.setAttribute('mongodb.connections.current', stats.connections.current);
    span.setAttribute('mongodb.connections.available', stats.connections.available);
    span.setAttribute('mongodb.opcounters.insert', stats.opcounters.insert);
    span.setAttribute('mongodb.opcounters.query', stats.opcounters.query);
    span.setAttribute('mongodb.opcounters.update', stats.opcounters.update);
    span.setAttribute('mongodb.opcounters.delete', stats.opcounters.delete);
    span.setAttribute('mongodb.memory.resident_mb', stats.mem.resident);
    span.setAttribute('mongodb.memory.virtual_mb', stats.mem.virtual);
    
    return stats;
  } catch (error) {
    span.recordException(error);
  } finally {
    span.end();
  }
};

// Collect server stats every minute
setInterval(collectServerStats, 60000);
```

{#Verifying-the-Setup}
## Vérifier la configuration

Une fois OpenTelemetry configuré dans votre application MongoDB :

1. Lancez votre application et effectuez plusieurs opérations sur la base de données

2. Ouvrez votre dashboard monoscope pour voir arriver les données de télémétrie

3. Repérez des métriques telles que :
   - Le temps d’exécution des requêtes
   - Le nombre d’opérations par collection
   - Les taux d’erreur
   - La taille des jeux de résultats

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope pour les requêtes MongoDB lentes
- Créez des dashboards personnalisés pour suivre les performances de MongoDB
- Corrélez les opérations de base de données avec les endpoints de l’API pour repérer les goulots d’étranglement
