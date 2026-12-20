---
sourceHash: aacce861ee504f0097e4ededc953741215467ab2
title: Catálogo de APIs
ogTitle: Catálogo de APIs - Cada endpoint que sirves y que llamas
---

{#API-Catalog}
# Catálogo de APIs

El catálogo de APIs lista cada host de API que tus servicios sirven o llaman, y cada endpoint de cada host. monoscope lo construye a partir de tu tráfico, así que los nuevos endpoints aparecen sin ninguna configuración. Abre **API Catalog** en la barra lateral.

```=html
{% render "docs/components/shot", name: "api-catalog", alt: "El catálogo de APIs con cada host, sus eventos de las últimas 24 horas y un gráfico de actividad" %}
```

{#Incoming-and-Outgoing}
## Entrantes y salientes

- **Incoming** lista los hosts que sirven tus servicios, como tu API pública.
- **Outgoing** lista los hosts a los que llaman tus servicios, como un proveedor de pagos u otro servicio interno.

Las APIs salientes suelen ser donde empieza una caída. Un proveedor cambia un campo de la respuesta o se vuelve lento, y tu servicio falla. El catálogo muestra estas llamadas junto a tus propios endpoints, con la solicitud y la respuesta completas de cada llamada en el [Explorer](/docs/dashboard/dashboard-pages/api-log-explorer/).

Para cada host, la lista muestra los eventos de las últimas 24 horas, cuándo se vio el host por última vez y un gráfico de actividad. Ordena la lista por **Most Active**, **Most recently accessed** o **Alphabetical**. Usa **Logs** para abrir los eventos del host en el Explorer.

{#Endpoints}
## Endpoints

Haz clic en un host para ver sus endpoints. Cada endpoint muestra su método, su ruta, su número de solicitudes y su actividad. monoscope reemplaza los IDs de las rutas por parámetros, así que `/users/42` y `/users/43` cuentan como un solo endpoint: `/users/{param}`.

Para ocultar un endpoint que ya no usas, selecciónalo y haz clic en **Archive**. Los endpoints archivados están en la pestaña **Archived**, donde puedes restaurarlos con **Unarchive**.

Cuando monoscope ve un endpoint nuevo, o un campo agregado, eliminado o modificado en una solicitud o una respuesta, abre un [issue](/docs/dashboard/dashboard-pages/issues/) de **API changes**.

{#Learned-API-Docs}
## Documentación de API aprendida

Haz clic en **API docs** en un host para ver el documento OpenAPI 3.1 que monoscope aprendió del tráfico. Muestra cada endpoint con sus parámetros y el esquema de los bodies de su solicitud y su respuesta.

- **Try it out** envía una solicitud al endpoint desde el navegador.
- **Download openapi.yaml** descarga el documento. Puedes importarlo en Postman, generar un cliente a partir de él o hacer commit en tu repositorio.
