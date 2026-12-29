---
sourceHash: 8112a56d5d2b91139c7871be891b1d2b8562a0a1
title: Equipo
ogTitle: Miembros, roles y equipos
---

{#Team}
# Equipo

La página **Team** lista las personas de un proyecto y los equipos que reciben alertas. Abre **Settings** → **Team**. Un admin del proyecto puede invitar miembros, cambiar roles y quitar miembros.

{#Invite-a-Member}
## Invita a un miembro

1. Haz clic en **Invite new member**.
2. Escribe la dirección de correo de la persona.
3. Selecciona un rol.
4. Haz clic en **Invite**.

| Rol | Qué puede hacer el miembro |
|---|---|
| **Admin** | Gestionar el equipo, la facturación y la configuración. |
| **Editor** | Crear dashboards, monitores y API keys. |
| **Viewer** | Solo lectura. |

Para cambiar un rol o quitar a un miembro, usa los controles junto al miembro en la lista.

{#Teams}
## Equipos

Un equipo es un grupo de miembros con sus propios canales de notificación. Cuando un [monitor](/docs/dashboard/dashboard-pages/monitors/) se dispara, avisa a los equipos que seleccionaste para él, así que cada alerta llega a las personas responsables del servicio.

El equipo **@everyone** incluye a todos los miembros del proyecto y usa los canales de la página de [Integraciones](/docs/dashboard/settings-pages/integrations/).

Para crear un equipo:

1. Haz clic en **New Team**.
2. Escribe un nombre y un **Handle**. Un handle va en minúsculas, empieza por una letra y usa guiones en lugar de espacios, por ejemplo `payments-oncall`.
3. Agrega miembros.
4. Selecciona dónde recibe alertas el equipo: correo electrónico, Slack, Discord, WhatsApp o PagerDuty.
5. Guarda el equipo.
