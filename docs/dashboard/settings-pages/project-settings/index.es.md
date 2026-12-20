---
sourceHash: 54a7d5ed64b2f4510325bcdc64a618102df213fc
title: Proyecto
ogTitle: Configuración del proyecto
---

{#Project}
# Proyecto

La página de configuración **Project** contiene el nombre del proyecto, su zona horaria y su configuración de alertas. Abre **Settings** → **Project**.

| Opción | Qué hace |
|---|---|
| **Project Name** | El nombre que aparece en la app, en las alertas y en los informes. |
| **Timezone** | La zona horaria de los informes y de la programación de las [rutinas](/docs/ai/routines/). |
| **Description** | Una nota breve sobre el proyecto. |
| **New endpoint alerts** | Envía una alerta cuando monoscope ve un endpoint nuevo. |
| **Runtime error alerts** | Envía una alerta cuando ocurre un nuevo error en tiempo de ejecución. |

Haz clic en **Save Changes** para aplicar la configuración. Las alertas van a los canales de la página de [Integraciones](/docs/dashboard/settings-pages/integrations/).

{#Scheduled-Reports}
## Informes programados

Los informes semanales y diarios son rutinas de IA. Abre **Agents** → **Routines** para gestionar su programación y sus resultados. Consulta [Rutinas](/docs/ai/routines/).

{#Delete-a-Project}
## Elimina un proyecto

```=html
<div class="callout">
  <i class="fa-solid fa-triangle-exclamation"></i>
  <p>Eliminar un proyecto borra de forma permanente el proyecto y todos sus datos. No se puede deshacer.</p>
</div>
```

En la parte inferior de la página, haz clic en **Delete project** y confirma.
