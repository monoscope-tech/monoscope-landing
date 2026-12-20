---
sourceHash: a1f1d424d74f2e64fae0aa556a2286f37f53e0ba
title: Integra monoscope con MongoDB
ogTitle: Cómo monitorear las operaciones de bases de datos MongoDB con monoscope y OpenTelemetry
---

{#Integrating-monoscope-with-MongoDB}
# Integra monoscope con MongoDB

Esta guía muestra cómo integrar monoscope con las operaciones de bases de datos MongoDB mediante OpenTelemetry para monitorear el rendimiento e identificar problemas.

{#Prerequisites}
## Requisitos previos

- Una base de datos MongoDB (local o Atlas)
- Una aplicación cliente de MongoDB
- Un proyecto de monoscope y su API key. Si aún no los tienes, sigue [Primeros pasos](/docs/onboarding/#get-your-api-key).

{#Setting-Up-OpenTelemetry-for-MongoDB}
## Configura OpenTelemetry para MongoDB

{#1-Configure-Environment-Variables}
### 1. Configura las variables de entorno

Define las variables de entorno de OpenTelemetry en el entorno de tu aplicación:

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

Reemplaza `YOUR_API_KEY` por la clave real de tu proyecto de monoscope.

{#2-Instrument-MongoDB-Client}
### 2. Instrumenta el cliente de MongoDB

Estos son ejemplos de instrumentación de MongoDB con OpenTelemetry en distintos lenguajes de programación:

{#Nodejs-Example-using-MongoDB-Native-Driver}
#### Ejemplo en Node.js (con el driver nativo de MongoDB)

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
#### Ejemplo en Java (con el driver de MongoDB para Java)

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
### 3. Usa las librerías de instrumentación automática de OpenTelemetry

Para integrarlo con menos código, puedes usar librerías de instrumentación automática:

{#Nodejs-Auto-Instrumentation}
#### Instrumentación automática en Node.js

1. Instala los paquetes necesarios:

```bash
npm install @opentelemetry/sdk-node @opentelemetry/resources @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-proto
```

2. Configura la instrumentación automática en tu aplicación:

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
#### Instrumentación automática en Java (con el agente de Java)

1. Descarga el agente de Java de OpenTelemetry:

```bash
wget https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

2. Ejecuta tu aplicación con el agente:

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
## Monitoreo avanzado de MongoDB

{#Tracking-Slow-Queries}
### Seguimiento de consultas lentas

Para registrar las consultas lentas, puedes activar el profiler de MongoDB:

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
### Monitorea las estadísticas del servidor MongoDB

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
## Verifica la configuración

Después de configurar OpenTelemetry en tu aplicación con MongoDB:

1. Ejecuta tu aplicación y realiza varias operaciones en la base de datos

2. Revisa tu dashboard de monoscope para ver los datos de telemetría entrantes

3. Busca métricas como:
   - Tiempo de ejecución de las consultas
   - Número de operaciones por colección
   - Tasas de error
   - Tamaño de los conjuntos de resultados

{#Next-Steps}
## Próximos pasos

- Configura alertas en monoscope para las consultas lentas de MongoDB
- Crea dashboards personalizados para monitorear el rendimiento de MongoDB
- Correlaciona las operaciones de la base de datos con los endpoints de tu API para identificar cuellos de botella
