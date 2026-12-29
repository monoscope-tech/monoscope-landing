---
sourceHash: 8f7d69c6492b762cfdf99a47a5114fd790dbe70d
title: Session replay y RUM
ogTitle: Session replay y monitoreo de usuarios reales
---

{#Session-Replay-and-RUM}
# Session replay y RUM

Real User Monitoring (RUM) muestra lo que tus usuarios ven en el navegador: cargas de página, web vitals, errores y clics. El session replay reproduce la sesión de un usuario con la consola del navegador al lado, para que veas qué hizo el usuario antes de un error.

RUM y session replay necesitan el [SDK de navegador de monoscope](/docs/sdks/Javascript/browser/). El SDK graba las sesiones con [rrweb](https://github.com/rrweb-io/rrweb) y enmascara por defecto las entradas sensibles.

{#RUM-Dashboard}
## Dashboard de RUM

Abre **Real User Monitoring** → **Dashboard** en la barra lateral. Usa el filtro **Application** de la parte superior para mostrar una sola app. El dashboard tiene cuatro pestañas:

- **Overview**: sesiones, errores del navegador, vistas de página, carga de página P75, páginas principales y sesiones recientes.
- **Web Vitals**: el P75 de cada Core Web Vital en el tiempo, y los vitals de cada página.
- **Errors**: el volumen de errores del navegador, las sesiones y usuarios afectados, y una tabla de errores del navegador.
- **Audience**: sesiones, usuarios identificados, y los navegadores y sistemas operativos que usan.

{#Find-a-Session}
## Encuentra una sesión

Abre **Real User Monitoring** → **Sessions**. Se abre el Explorer con la visualización **Sessions**. Las tarjetas de la parte superior muestran el número de sesiones, el porcentaje de sesiones con errores, la duración mediana y P95, y el número de usuarios.

Ordena las sesiones por **Last seen**, **First seen**, **Duration**, **Errors** o **Events**. Usa una consulta o las facetas para filtrarlas. Por ejemplo, para encontrar las sesiones de un usuario:

```kql
attributes.user.email == "ada@example.com"
```

{#Replay-a-Session}
## Reproduce una sesión

```=html
{% render "docs/components/shot", name: "session-replay", alt: "El reproductor de session replay con la página grabada, una línea de tiempo y la consola del navegador" %}
```

Haz clic en una sesión para abrir el reproductor. También puedes abrir un replay desde un [issue](/docs/dashboard/dashboard-pages/issues/) que tenga una sesión, o desde un evento compartido.

- **Next error** (atajo de teclado `N`) salta al siguiente error y abre la consola.
- **Skip idle** salta los periodos inactivos de más de 2 segundos.
- **Playback speed** cambia la velocidad de reproducción de la sesión.
- El panel de la consola muestra los errores, advertencias y logs de la página. Fíltralo por nivel.
- **Share moment** copia un enlace que abre el reproductor en el momento actual.

Para ver todos los atajos de teclado, abre **Keyboard shortcuts** en el reproductor.
