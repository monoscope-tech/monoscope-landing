---
sourceHash: ae627dc3617036cbfda45b44eddcb424ed75ef8e
title: Integraciones
ogTitle: Canales de alerta - Correo electrónico, Slack, Discord, WhatsApp y PagerDuty
---

{#Integrations}
# Integraciones

La página **Integrations** define a dónde envía monoscope las alertas del proyecto: correo electrónico, Slack, Discord, WhatsApp y PagerDuty. Abre **Settings** → **Integrations**.

```=html
{% render "docs/components/shot", name: "settings-integrations", alt: "La página de integraciones con los canales de email, Slack, Discord, WhatsApp y PagerDuty" %}
```

Los canales de esta página pertenecen al equipo **@everyone**, que incluye a todos los miembros del proyecto. Para enviar algunas alertas a un grupo más pequeño, crea un [equipo](/docs/dashboard/settings-pages/manage-members/#Teams) con sus propios canales.

Después de cambiar un canal, haz clic en **Save changes**.

{#Channels}
## Canales

| Canal | Cómo conectarlo |
|---|---|
| **Email** | Agrega las direcciones de correo en **Recipients**. Los nuevos miembros del proyecto se agregan automáticamente. |
| **Slack** | Haz clic en **Connect Slack agent** y aprueba la app en Slack. Después agrega canales en **Slack channels**. Invita la app de monoscope a cada canal. Consulta [Slack](/docs/integrations/slack/). |
| **Discord** | Haz clic en **Add to Discord** y selecciona el servidor. Después agrega canales en **Discord**. |
| **WhatsApp** | Agrega números de teléfono en **Phone numbers**. |
| **PagerDuty** | En PagerDuty, abre **Services** → **Integrations** y agrega una integración **Events API v2**. Pega su **Integration Key** y haz clic en **Connect**. |

Las apps de Slack y Discord también permiten que tu equipo le haga preguntas al [AI SRE](/docs/ai/ai-sre/) desde un canal.

{#Test-a-Channel}
## Prueba un canal

Haz clic en **Test** junto a un canal para enviar una alerta de prueba. **Test History** lista cada prueba con su estado, canal, tipo de alerta y hora. Puedes enviar una prueba cada 60 segundos.

{#User-Identity-in-Alerts}
## Identidad del usuario en las alertas

**Include affected user identity in alerts** agrega a las alertas de error de Slack el nombre y el correo del usuario a partir de tu telemetría. Está activada por defecto. Si las alertas de este proyecto no deben contener datos personales, desactívala.
