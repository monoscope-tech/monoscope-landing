---
sourceHash: 51bf6d44ed035913f055f0dd8f04821c7f79a1d9
title: "Intégrer monoscope avec MySQL"
ogTitle: "Surveiller les opérations de base de données MySQL avec monoscope et OpenTelemetry"
---

{#Integrating-monoscope-with-MySQL}
# Intégrer monoscope avec MySQL

Ce guide montre comment intégrer monoscope aux opérations de base de données MySQL avec OpenTelemetry pour suivre les performances des requêtes et repérer les problèmes.

```=html
<hr>
```

{#Prerequisites}
## Prérequis

- Un serveur de base de données MySQL
- Une application cliente de base de données
- Un projet monoscope et sa clé d’API. Si vous ne les avez pas encore, suivez [Premiers pas](/docs/onboarding/#get-your-api-key).

{#Setting-Up-OpenTelemetry-for-MySQL}
## Configurer OpenTelemetry pour MySQL

{#1-Configure-Environment-Variables}
### 1. Configurer les variables d’environnement

Définissez les variables d’environnement OpenTelemetry dans l’environnement de votre application :

```bash
# Specifies the endpoint URL for the OpenTelemetry collector
export OTEL_EXPORTER_OTLP_ENDPOINT="https://otel.monoscopehq.com"

# Specifies the name of the service
export OTEL_SERVICE_NAME="mysql-service"

# Adds your API KEY to the resource
export OTEL_RESOURCE_ATTRIBUTES="x-api-key=YOUR_API_KEY"

# Specifies the protocol to use for the OpenTelemetry exporter
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
```

Remplacez `YOUR_API_KEY` par la clé de votre projet monoscope.

{#2-Instrument-MySQL-Database-Client}
### 2. Instrumenter le client de base de données MySQL

Voici des exemples d’instrumentation de MySQL avec OpenTelemetry dans plusieurs langages :

{#Java-Example-using-JDBC}
#### Exemple Java (avec JDBC)

```java
import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class MySQLExample {
    private final Tracer tracer = GlobalOpenTelemetry.getTracer("mysql-instrumentation");
    private final String jdbcUrl = "jdbc:mysql://localhost:3306/mydatabase";
    private final String username = "user";
    private final String password = "password";

    public List<Product> getProducts() {
        Span span = tracer.spanBuilder("mysql.query").startSpan();
        try {
            span.setAttribute("db.system", "mysql");
            span.setAttribute("db.name", "mydatabase");
            span.setAttribute("db.operation", "SELECT");
            span.setAttribute("db.statement", "SELECT id, name, price FROM products");
            
            List<Product> products = new ArrayList<>();
            
            try (Connection conn = DriverManager.getConnection(jdbcUrl, username, password);
                 PreparedStatement stmt = conn.prepareStatement("SELECT id, name, price FROM products");
                 ResultSet rs = stmt.executeQuery()) {
                
                while (rs.next()) {
                    Product product = new Product();
                    product.setId(rs.getLong("id"));
                    product.setName(rs.getString("name"));
                    product.setPrice(rs.getBigDecimal("price"));
                    products.add(product);
                }
            }
            
            span.setAttribute("db.result_count", products.size());
            return products;
        } catch (Exception e) {
            span.recordException(e);
            throw new RuntimeException("Failed to query products", e);
        } finally {
            span.end();
        }
    }

    public void createProduct(Product product) {
        Span span = tracer.spanBuilder("mysql.insert").startSpan();
        try {
            span.setAttribute("db.system", "mysql");
            span.setAttribute("db.name", "mydatabase");
            span.setAttribute("db.operation", "INSERT");
            span.setAttribute("db.statement", "INSERT INTO products (name, price) VALUES (?, ?)");
            
            try (Connection conn = DriverManager.getConnection(jdbcUrl, username, password);
                 PreparedStatement stmt = conn.prepareStatement("INSERT INTO products (name, price) VALUES (?, ?)")) {
                
                stmt.setString(1, product.getName());
                stmt.setBigDecimal(2, product.getPrice());
                int rowsAffected = stmt.executeUpdate();
                
                span.setAttribute("db.rows_affected", rowsAffected);
            }
        } catch (Exception e) {
            span.recordException(e);
            throw new RuntimeException("Failed to create product", e);
        } finally {
            span.end();
        }
    }
}
```

{#Nodejs-Example-using-mysql2}
#### Exemple Node.js (avec mysql2)

```javascript
const mysql = require('mysql2/promise');
const opentelemetry = require('@opentelemetry/api');

const tracer = opentelemetry.trace.getTracer('mysql-instrumentation');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'user',
  password: 'password',
  database: 'mydatabase',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function getProducts() {
  const span = tracer.startSpan('mysql.query');
  
  try {
    span.setAttribute('db.system', 'mysql');
    span.setAttribute('db.name', 'mydatabase');
    span.setAttribute('db.operation', 'SELECT');
    span.setAttribute('db.statement', 'SELECT id, name, price FROM products');
    
    const [rows] = await pool.query('SELECT id, name, price FROM products');
    
    span.setAttribute('db.result_count', rows.length);
    return rows;
  } catch (error) {
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}

async function createProduct(name, price) {
  const span = tracer.startSpan('mysql.insert');
  
  try {
    span.setAttribute('db.system', 'mysql');
    span.setAttribute('db.name', 'mydatabase');
    span.setAttribute('db.operation', 'INSERT');
    span.setAttribute('db.statement', 'INSERT INTO products (name, price) VALUES (?, ?)');
    
    const [result] = await pool.query(
      'INSERT INTO products (name, price) VALUES (?, ?)',
      [name, price]
    );
    
    span.setAttribute('db.rows_affected', result.affectedRows);
    span.setAttribute('db.mysql.insert_id', result.insertId);
    
    return result;
  } catch (error) {
    span.recordException(error);
    throw error;
  } finally {
    span.end();
  }
}
```

{#3-Using-OpenTelemetry-Auto-Instrumentation-Libraries}
### 3. Utiliser les bibliothèques d’auto-instrumentation OpenTelemetry

Pour une intégration plus simple, vous pouvez utiliser des bibliothèques d’auto-instrumentation :

{#Java-Auto-Instrumentation-using-Java-Agent}
#### Auto-instrumentation Java (avec l’agent Java)

1. Téléchargez l’agent Java OpenTelemetry :

```bash
wget https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

2. Lancez votre application avec l’agent :

```bash
java -javaagent:path/to/opentelemetry-javaagent.jar \
     -Dotel.service.name=mysql-service \
     -Dotel.exporter.otlp.endpoint=https://otel.monoscopehq.com \
     -Dotel.exporter.otlp.protocol=grpc \
     -Dotel.resource.attributes=x-api-key=YOUR_API_KEY \
     -jar your-application.jar
```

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
    'service.name': 'mysql-service',
  }),
});

// Initialize the SDK before importing MySQL
sdk.start();

// Now it's safe to import and use MySQL
const mysql = require('mysql2/promise');
```

{#Advanced-MySQL-Monitoring}
## Surveillance avancée de MySQL

{#Monitoring-Slow-Queries}
### Surveiller les requêtes lentes

Pour repérer les requêtes MySQL lentes :

1. Activez le slow query log dans MySQL :

```sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL slow_query_log_file = '/var/log/mysql/mysql-slow.log';
SET GLOBAL long_query_time = 1.0;  -- Log queries taking more than 1 second
```

2. Créez un script de surveillance qui consulte régulièrement le slow query log :

```javascript
const fs = require('fs');
const readline = require('readline');
const opentelemetry = require('@opentelemetry/api');

const tracer = opentelemetry.trace.getTracer('mysql-slow-query-monitor');
const slowLogPath = '/var/log/mysql/mysql-slow.log';

async function monitorSlowQueries() {
  const span = tracer.startSpan('mysql.slow_query_check');
  
  try {
    // Get file size to track changes
    const stats = fs.statSync(slowLogPath);
    const fileSize = stats.size;
    
    // Read only new entries since last check
    if (global.lastFileSize && global.lastFileSize < fileSize) {
      const stream = fs.createReadStream(slowLogPath, {
        start: global.lastFileSize,
        end: fileSize
      });
      
      const rl = readline.createInterface({
        input: stream,
        crlfDelay: Infinity
      });
      
      let currentQuery = {
        time: null,
        user: null,
        query: ''
      };
      
      for await (const line of rl) {
        if (line.startsWith('# Time:')) {
          currentQuery.time = line.substring(8).trim();
        } else if (line.startsWith('# User@Host:')) {
          currentQuery.user = line.substring(12).trim();
        } else if (line.startsWith('# Query_time:')) {
          const queryTimeMatch = line.match(/Query_time: (\d+\.\d+)/);
          if (queryTimeMatch) {
            currentQuery.queryTime = parseFloat(queryTimeMatch[1]);
          }
        } else if (line && !line.startsWith('#')) {
          currentQuery.query += line + ' ';
        } else if (line === '' && currentQuery.query) {
          // End of a query record
          reportSlowQuery(currentQuery);
          currentQuery = {
            time: null,
            user: null,
            query: ''
          };
        }
      }
    }
    
    global.lastFileSize = fileSize;
  } catch (error) {
    span.recordException(error);
    console.error('Error monitoring slow queries:', error);
  } finally {
    span.end();
  }
}

function reportSlowQuery(queryInfo) {
  const span = tracer.startSpan('mysql.slow_query');
  
  try {
    span.setAttribute('db.system', 'mysql');
    span.setAttribute('db.query_time_seconds', queryInfo.queryTime);
    span.setAttribute('db.user', queryInfo.user);
    span.setAttribute('db.statement', queryInfo.query.trim());
    
    console.log(`Detected slow query: ${queryInfo.queryTime}s - ${queryInfo.query.trim()}`);
  } finally {
    span.end();
  }
}

// Initialize last file size
global.lastFileSize = fs.statSync(slowLogPath).size;

// Check for slow queries every minute
setInterval(monitorSlowQueries, 60000);
```

{#Monitoring-MySQL-Server-Metrics}
### Surveiller les métriques du serveur MySQL

```javascript
async function collectMySQLMetrics() {
  const span = tracer.startSpan('mysql.server_metrics');
  
  try {
    // Connect to MySQL and fetch global status
    const [rows] = await pool.query('SHOW GLOBAL STATUS');
    
    // Convert to key-value object
    const metrics = {};
    for (const row of rows) {
      metrics[row.Variable_name] = row.Value;
    }
    
    // Record key metrics
    span.setAttribute('mysql.connections', metrics.Connections);
    span.setAttribute('mysql.threads_connected', metrics.Threads_connected);
    span.setAttribute('mysql.questions', metrics.Questions);
    span.setAttribute('mysql.slow_queries', metrics.Slow_queries);
    span.setAttribute('mysql.uptime', metrics.Uptime);
    span.setAttribute('mysql.com_select', metrics.Com_select);
    span.setAttribute('mysql.com_insert', metrics.Com_insert);
    span.setAttribute('mysql.com_update', metrics.Com_update);
    span.setAttribute('mysql.com_delete', metrics.Com_delete);
    
    return metrics;
  } catch (error) {
    span.recordException(error);
    console.error('Error collecting MySQL metrics:', error);
  } finally {
    span.end();
  }
}

// Collect MySQL metrics every minute
setInterval(collectMySQLMetrics, 60000);
```

{#Verifying-the-Setup}
## Vérifier la configuration

Une fois OpenTelemetry configuré dans votre application MySQL :

1. Lancez votre application et effectuez plusieurs opérations sur la base de données

2. Ouvrez votre dashboard monoscope pour voir arriver les données de télémétrie

3. Repérez des métriques telles que :
   - Le temps d’exécution des requêtes
   - Le nombre d’opérations sur la base de données
   - Les taux d’erreur
   - La taille des jeux de résultats

{#Next-Steps}
## Étapes suivantes

- Configurez des alertes dans monoscope pour les requêtes MySQL lentes
- Créez des dashboards personnalisés pour suivre les performances de MySQL
- Corrélez les opérations de base de données avec les endpoints de l’API pour repérer les goulots d’étranglement
