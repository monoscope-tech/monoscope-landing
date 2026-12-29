---
sourceHash: aedb662a68ab2eb0bee172a9d33a761c48f85c18
title: Revisiones de impacto en producción
ogTitle: Revisa pull requests con evidencia de producción
---

{#Production-Impact-Reviews}
# Revisiones de impacto en producción

Una revisión de impacto en producción conecta un pull request con los servicios que modifica. monoscope lee el diff y la telemetría de producción, y después reporta riesgos concretos de fiabilidad, rendimiento y observabilidad. Cuando un cambio necesita una demostración, también puede [registrar el comportamiento en ambas revisiones](/docs/ai/proofs/).

Por ejemplo, un pull request agrega reintentos a la captura de pagos. Una revisión puede inspeccionar el tráfico reciente con timeouts e identificar un reintento que cambia la clave de idempotencia. Las observaciones de producción muestran con qué frecuencia ocurre esa condición. Una demostración local puede mostrar qué hace el código propuesto en esa condición.

La revisión no asume que el código propuesto ya está desplegado. La telemetría que falta aparece como un hueco de cobertura.

{#Before-You-Start}
## Antes de empezar

Necesitas:

- Un proyecto con telemetría de un servicio con nombre, como `checkout-api`.
- Un repositorio en **GitHub.com**, conectado mediante la **GitHub App**.
- Un mapeo de servicio entre ese repositorio y el nombre del servicio en tu telemetría.
- Una rutina **Production impact review** activa.
- Permiso de editor del proyecto para cambiar la configuración de revisiones o volver a ejecutar una revisión.

Las conexiones con token y otros hosts de Git pueden aportar contexto del código fuente y sincronización de configuración. Por ahora, las revisiones automáticas de pull requests requieren la conexión con la App de GitHub.com.

{#Connect-a-Repository}
## Conecta un repositorio

1. Abre **Repositories** en la barra lateral.
2. Conecta la cuenta de la GitHub App y selecciona el repositorio.
3. Abre el repositorio y vincula los servicios con nombre que compila.
4. En cada mapeo, usa el nombre de servicio que tu aplicación emite como `resource.service.name`.
5. En un monorepo, mapea cada servicio con sus rutas de código fuente.

Abre **Explorer** para comprobar que el servicio tiene datos recientes:

```kql
resource.service.name == "checkout-api"
| summarize events = count() by bin(timestamp, 1d)
```

Selecciona un rango de siete días. Reemplaza `checkout-api` por el nombre de tu servicio. Si no aparecen filas, corrige el nombre del servicio o la [integración](/docs/sdks/troubleshooting/) antes de confiar en la cobertura de la revisión.

{#Enable-Reviews}
## Activa las revisiones

1. Abre el panel **Production impact reviews** del repositorio.
2. Selecciona **Review pull requests**.
3. Selecciona **Production evidence in GitHub**.
4. Haz clic en **Save review settings**.
5. Abre **Manage review routine and runs**.
6. Activa o reanuda la rutina **Production impact review**.

La configuración del repositorio define qué pull requests disparan una revisión:

| Configuración | Comportamiento |
|---|---|
| **Ready pull requests** | Revisa los pull requests abiertos que no son borradores. Es la opción predeterminada. |
| **Drafts and ready pull requests** | Incluye los pull requests en borrador. |
| **Only when asked** | Espera una petición explícita en un comentario del pull request. |

Con las revisiones automáticas activadas, los nuevos commits disparan una revisión de la nueva revisión del código. Una revisión más reciente reemplaza a una ejecución anterior. El historial de revisiones indica qué commit cubre cada resultado.

{#Request-a-Review-in-GitHub}
## Pide una revisión en GitHub

Agrega un comentario al pull request:

```text
@monoscope review
```

Para pedir una demostración grabada, usa:

```text
@monoscope prove it, check the second retry after a timeout
```

`@monoscope test` también pide una demostración. Agrega un foco en la misma línea para dirigir la investigación. Las peticiones funcionan en todos los modos de disparo, incluido **Only when asked**. Quien comenta debe ser owner, miembro o colaborador del repositorio. Los comentarios de bots no disparan revisiones.

Una petición de demostración pide una grabación o una explicación de cualquier comportamiento no verificado. No garantiza una demostración exitosa.

{#Read-the-Result}
## Lee el resultado

Abre **Review history** desde el repositorio, o lee el comentario en el pull request.

| Parte | Cómo usarla |
|---|---|
| **Claims and recordings** | Compara el comportamiento que declara el pull request con el resultado grabado. Consulta [Demostraciones](/docs/ai/proofs/). |
| **Merge risk** | Lee la evaluación de alineación, impacto, verificación, costo de rollback y detección de errores. La calificación general combina estas dimensiones. |
| **Worth checking in production** | Revisa cada hallazgo sobre líneas modificadas, su mecanismo, su evidencia de telemetría y su siguiente comprobación. |
| **Coverage gaps** | Identifica telemetría faltante, consultas no disponibles o comportamiento que la revisión no pudo verificar. |
| **Revision and time window** | Comprueba que el commit revisado y el periodo de producción coinciden con tu investigación. |

La evidencia de producción inicial cubre los siete días anteriores. El volumen de tráfico por sí solo no demuestra un defecto. Un hallazgo conecta el código modificado con un mecanismo de fallo y la telemetría relevante.

Una revisión sin hallazgos puede tener aun así una cobertura desconocida. Lee la sección de cobertura antes de tomar el resultado como garantía.

{#Choose-What-Appears-in-GitHub}
## Elige qué aparece en GitHub

**Production evidence in GitHub** tiene dos opciones:

- **Links only**, la predeterminada, enlaza a la evidencia en monoscope.
- **Aggregates and links** también incluye en el comentario de GitHub los conteos de producción y el periodo de observación.

Elige la opción pensando en todas las personas que pueden leer el repositorio. Las grabaciones de demostraciones muestran los comandos, la salida o el estado de la aplicación que se ejercitaron durante la revisión. Usa fixtures sintéticos en las recetas de demostración.

Las ejecuciones de revisiones y demostraciones usan recursos de IA medidos. Consulta los [precios](/pricing/) y la vista de uso en **Repositories**.

{#Troubleshooting}
## Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| **Link a named service** | Agrega un mapeo de servicio y comprueba que su nombre coincide con la telemetría entrante. |
| **Link source context through the GitHub App** | Una conexión con token por sí sola no activa las revisiones automáticas. Conecta el repositorio mediante la App. |
| **Activate or resume the routine** | Abre la rutina vinculada y actívala. La configuración de disparo del repositorio no sustituye la activación de la rutina. |
| **Automatic reviews are unavailable** | Pide a tu administrador de monoscope que termine la configuración del worker de revisiones o de la GitHub App que indica el panel. |
| No hay revisión automática en un borrador | Selecciona **Drafts and ready pull requests**, o pide una revisión con un comentario. |
| Una ejecución fue reemplazada | Lee la ejecución del commit más reciente. |
| Revisión incompleta o fallida | Lee el mensaje de fallo. Después de corregir la causa, usa **Rerun review** en la revisión más reciente. |
| Cobertura de producción desconocida | Comprueba que los servicios mapeados emiten los campos relevantes dentro de la ventana de observación. Una consulta no disponible no equivale a cero coincidencias. |

Para configurar repositorios y el contexto del código fuente, consulta [AI SRE](/docs/ai/ai-sre/#Connect-Your-Code). Para una demostración repetible de un cambio, escribe una [receta de demostración](/docs/ai/proofs/).
