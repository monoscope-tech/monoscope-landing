---
sourceHash: 382ae22409ae608b40b80fa48e140ed74ef0dce3
title: Almacenamiento
ogTitle: Configura tu propio bucket S3 - monoscope
---

{#Storage-Your-Own-S3-Bucket}
# Almacenamiento: tu propio bucket S3

Conecta tu propio bucket S3 o compatible con S3 y monoscope lo usa como base de datos de tu proyecto. Cada payload de solicitud y de respuesta, log, span, métrica y session replay se escribe en tu bucket, y monoscope lo consulta desde ahí.

Los datos se guardan como tablas abiertas de [Delta Lake](https://delta.io/) con archivos Parquet. El bucket es tuyo: tú controlas el acceso, el cifrado y la retención, y puedes consultar los datos directamente con DuckDB, Spark, Polars o tu propio código.

Tu propio bucket es un plan de pago de 199 US$/mes, en lugar del plan Cloud de 29 US$. Consulta los [precios](/pricing/).

{#Why-Use-Your-Own-S3-Bucket}
## ¿Por qué usar tu propio bucket S3?

- **Soberanía de los datos**: conserva todos los datos dentro de tu propia infraestructura
- **Cumplimiento**: cumple con GDPR, HIPAA y los requisitos de residencia de datos
- **Retención ilimitada**: conserva los datos todo el tiempo que los necesites, por ejemplo para resolver una disputa con un proveedor meses después
- **Formato abierto**: Delta Lake y Parquet, legibles por cualquier herramienta que los admita. Sin paso de exportación y sin dependencia de proveedor
- **Construye sobre ellos**: alimenta registros de auditoría o dashboards de actividad para tus propios clientes con los mismos datos
- **Optimización de costos**: usa tu infraestructura de almacenamiento actual o tu proveedor preferido

{#Supported-Providers}
## Proveedores compatibles

monoscope funciona con AWS S3 y con cualquier almacenamiento de objetos compatible con S3:

- **AWS S3** (compatibilidad nativa)
- **MinIO** (autoalojado)
- **DigitalOcean Spaces**
- **Cloudflare R2**
- **Backblaze B2**
- **Cualquier almacenamiento compatible con S3**

{#Required-IAM-Permissions}
## Permisos de IAM necesarios

Crea una política de IAM con los siguientes permisos para tu bucket S3:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetObject",
        "s3:PutObject",
        "s3:CreateBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-bucket-name",
        "arn:aws:s3:::your-bucket-name/*"
      ]
    }
  ]
}
```

Reemplaza `your-bucket-name` por el nombre real de tu bucket.

{#Configuration-Fields}
## Campos de configuración

Abre **Settings** → **Storage** en tu proyecto. Una persona con rol de editor del proyecto puede configurar el almacenamiento.

| Campo | Obligatorio | Descripción |
|-------|----------|-------------|
| Access Key ID | Sí | Tu access key de AWS/S3 |
| Secret Access Key | Sí | Tu secret key de AWS/S3 |
| Region | Sí | Región de S3 (por ejemplo `us-east-1`, `eu-west-1`) |
| Bucket Name | Sí | Nombre de tu bucket S3 |
| Custom Endpoint | No | URL del endpoint para proveedores compatibles con S3 |

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>El campo <b>Custom Endpoint</b> solo hace falta para proveedores compatibles con S3 que no son AWS, como MinIO o DigitalOcean Spaces.</p>
</div>
```

{#Setup-Guide-for-AWS-S3}
## Guía de configuración para AWS S3

{#Step-1-Create-an-S3-Bucket}
### Paso 1: crea un bucket S3

1. Ve a la [consola de AWS S3](https://s3.console.aws.amazon.com/)
2. Haz clic en **Create bucket**
3. Escribe un nombre de bucket único
4. Selecciona tu región preferida
5. Deja el resto de opciones por defecto o configúralas según necesites
6. Haz clic en **Create bucket**

{#Step-2-Create-an-IAM-User}
### Paso 2: crea un usuario de IAM

1. Ve a la [consola de IAM](https://console.aws.amazon.com/iam/)
2. Haz clic en **Users** → **Create user**
3. Escribe un nombre de usuario (por ejemplo `monoscope-s3-user`)
4. Haz clic en **Next**
5. Selecciona **Attach policies directly**
6. Haz clic en **Create policy** y pega la política JSON de arriba
7. Adjunta la política al usuario
8. Haz clic en **Create user**

{#Step-3-Generate-Access-Keys}
### Paso 3: genera las claves de acceso

1. Selecciona el usuario que acabas de crear
2. Ve a la pestaña **Security credentials**
3. Haz clic en **Create access key**
4. Selecciona **Third-party service**
5. Copia el **Access Key ID** y la **Secret Access Key**

```=html
<div class="callout">
  <i class="fa-solid fa-circle-exclamation"></i>
  <p><b>Importante:</b> guarda tu secret access key en un lugar seguro. No podrás volver a verla después de este paso.</p>
</div>
```

{#Step-4-Configure-in-Monoscope}
### Paso 4: configúralo en monoscope

1. Ve a tu proyecto en monoscope
2. Abre **Settings** → **Storage**
3. Escribe tus credenciales:
   - Access Key ID
   - Secret Access Key
   - Region (por ejemplo `us-east-1`)
   - Bucket Name
4. Haz clic en **Validate & Save**

monoscope comprueba que puede acceder al bucket antes de guardar la configuración. Si la comprobación pasa, la página muestra **Connected**.

{#Setup-for-Other-Providers}
## Configuración para otros proveedores

{#MinIO}
### MinIO

Para MinIO, usa el campo **Custom Endpoint**:

- **Endpoint**: la URL de tu servidor MinIO (por ejemplo `https://minio.example.com`)
- **Region**: normalmente `us-east-1` (o la que hayas configurado)
- **Access Key / Secret Key**: tus credenciales de MinIO

{#DigitalOcean-Spaces}
### DigitalOcean Spaces

- **Endpoint**: `https://<region>.digitaloceanspaces.com` (por ejemplo `https://nyc3.digitaloceanspaces.com`)
- **Region**: la región de tu Space (por ejemplo `nyc3`)
- **Access Key / Secret Key**: genéralas en la configuración de API de DigitalOcean

{#Cloudflare-R2}
### Cloudflare R2

- **Endpoint**: `https://<account-id>.r2.cloudflarestorage.com`
- **Region**: `auto`
- **Access Key / Secret Key**: genera tokens de API de R2 en el dashboard de Cloudflare

{#Data-Storage-Format}
## Formato de almacenamiento de los datos

Los logs, spans y solicitudes de API (incluidos los payloads de solicitud y de respuesta) se escriben en la tabla Delta `otel_logs_and_spans`. Las métricas se escriben en `otel_metrics`. Ambas tablas están particionadas por `project_id` y `date`:

```text
s3://your-bucket/timefusion/otel_logs_and_spans/project_id=<project-id>/date=2026-09-27/*.parquet
s3://your-bucket/timefusion/otel_metrics/project_id=<project-id>/date=2026-09-27/*.parquet
```

Los session replays se guardan en el mismo bucket como archivos JSON (`{session-id}.json`), cada uno con un array de eventos de [rrweb](https://github.com/rrweb-io/rrweb).

```=html
<div class="callout">
  <i class="fa-solid fa-circle-info"></i>
  <p>Filtra siempre por <code>project_id</code> y <code>date</code>. Son las columnas de partición, así que filtrar por ellas permite que la consulta omita todos los archivos fuera de ese rango.</p>
</div>
```

{#Query-Your-Data-With-DuckDB}
## Consulta tus datos con DuckDB

Como las tablas son Delta Lake estándar, la extensión `delta` de [DuckDB](https://duckdb.org/) las lee con la configuración predeterminada. Ejecuta `duckdb` y carga tus credenciales de AWS:

```sql
INSTALL delta;
LOAD delta;
CREATE SECRET (TYPE s3, PROVIDER credential_chain);
```

Cuenta los errores de servidor por ruta en los últimos 7 días:

```sql
SELECT attributes___http___route AS route,
       count(*) AS errors
FROM delta_scan('s3://your-bucket/timefusion/otel_logs_and_spans')
WHERE project_id = '<project-id>'
  AND date >= current_date - 7
  AND attributes___http___response___status_code >= 500
GROUP BY route
ORDER BY errors DESC;
```

Lista cada llamada que tu servicio hizo a la API de un proveedor en un día concreto, con el código de estado que devolvió. Es el registro que necesitas cuando un proveedor confirmó una solicitud pero nunca actuó sobre ella:

```sql
SELECT timestamp,
       attributes___http___request___method AS method,
       attributes___url___full AS url,
       attributes___http___response___status_code AS status
FROM delta_scan('s3://your-bucket/timefusion/otel_logs_and_spans')
WHERE project_id = '<project-id>'
  AND date = DATE '2026-09-27'
  AND attributes___server___address = 'api.supplier.com'
ORDER BY timestamp;
```

Las mismas tablas funcionan con cualquier lector de Delta Lake, como Spark, Polars, `delta-rs` para Python y Rust, o Trino.

{#Connection-Status}
## Estado de la conexión

El estado en la parte superior de la página **Storage** muestra:

- **Connected**: el bucket es accesible y está listo para usarse
- **Not connected**: revisa tus credenciales o los permisos del bucket

{#Removing-S3-Configuration}
## Quitar la configuración de S3

Para volver al almacenamiento predeterminado de monoscope:

1. Abre **Settings** → **Storage**
2. Haz clic en **Remove bucket**
3. Confirma la eliminación

Los datos que ya están en tu bucket S3 se conservan intactos, pero monoscope deja de escribir datos nuevos ahí.
