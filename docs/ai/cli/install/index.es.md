---
sourceHash: ce7a1c2ee7f416a8cedadd201d8cc0494f5cac1e
title: Instalación y autenticación
---

{#Install-Authenticate}
# Instalación y autenticación

Un único binario estático para Linux y macOS, x86_64 y arm64. Sin runtime,
sin Docker, sin peleas con gestores de paquetes: `curl | sh` y listo.

{#Install}
## Instalación

{#One-liner-recommended}
### En una línea (recomendado)

```sh
curl https://monoscopehq.com/install.sh | sh
```

El script:

1. Detecta tu plataforma (`linux-x86_64`, `linux-arm64`, `darwin-x86_64`, `darwin-arm64`).
2. Descarga de GitHub el archivo de la versión correspondiente.
3. Verifica el checksum SHA256.
4. Instala `monoscope` en `~/.local/bin` (cámbialo con `MONOSCOPE_INSTALL_DIR`).

{#Specific-version}
### Una versión específica

```sh
curl https://monoscopehq.com/install.sh | sh -s v1.2.3
```

{#Custom-install-location}
### Ubicación de instalación personalizada

```sh
curl https://monoscopehq.com/install.sh | MONOSCOPE_INSTALL_DIR=/usr/local/bin sh
```

{#Upgrading}
### Actualizar

Volver a ejecutar el script de instalación actualiza a la última versión. Si el binario
ya está al día, el script termina con `already up to date`. Para forzar la reinstalación
de la misma versión, pasa `--force`:

```sh
curl https://monoscopehq.com/install.sh | sh -s -- --force
```

{#Verify}
### Verificar

```sh
monoscope --version
monoscope --help
```

{#Authenticate}
## Autenticación

{#Browser-based-login-interactive}
### Inicio de sesión en el navegador (interactivo)

```sh
monoscope auth login
```

Abre tu navegador, te pide aprobar un código de dispositivo y después escribe un
token de sesión en `~/.config/monoscope/tokens.json` (modo `0600`).

{#Several-projects-and-accounts}
### Varios proyectos y cuentas

Requiere CLI 0.6.35 o posterior. Ejecuta `monoscope auth login` una vez por cuenta; cada inicio de sesión se guarda junto a los demás. Después nombra el proyecto, y la CLI usa el inicio de sesión que tiene acceso a él:

```sh
monoscope projects list                      # every project, with its account
monoscope -p checkout-prod issues list       # by name or UUID
monoscope projects use checkout-prod         # set the default
```

Un nombre ignora mayúsculas y puntuación, y basta con parte del nombre si solo coincide un proyecto.
Una API key solo accede a su propio proyecto, así que nombrar otro falla.

{#Token-based-login-CI-non-interactive}
### Inicio de sesión con token (CI / no interactivo)

Para pipelines de CI y cualquier entorno donde abrir un navegador no sea práctico,
usa en su lugar una API key de larga duración. Genera una en el dashboard
(*Settings → API Keys*) o con la propia CLI una vez que hayas iniciado sesión:

```sh
monoscope api-keys create "ci-pipeline" -o json | jq -r .key
```

Después:

```sh
monoscope auth login --token <api-key>
```

O sáltate el archivo y pásala por variable de entorno:

```sh
export MONOSCOPE_API_KEY=<api-key>
monoscope auth status
```

{#Status-logout}
### Estado y cierre de sesión

```sh
monoscope auth status     # human-readable
monoscope --json auth status   # {authenticated, method, api_url, project, accounts}
monoscope auth logout EMAIL    # end one account's login
monoscope auth logout     # end every login
```

```=html
<div class="callout">
  <i class="fa-solid fa-shield-halved"></i>
  <p><strong>El modo no interactivo se detecta automáticamente.</strong>
  Cuando stdout no es una TTY, cuando se define <code>CI=1</code> /
  <code>CLAUDE_CODE=1</code>, o cuando pasas <code>--json</code> /
  <code>--yaml</code>, <code>auth login</code> sin <code>--token</code>
  termina con código distinto de cero en lugar de iniciar una espera de 5 minutos por el código de dispositivo. Pasa siempre
  un token cuando se ejecute sin supervisión.</p>
</div>
```

{#Configure}
## Configuración

La configuración se resuelve en este orden (gana la última):

1. `~/.config/monoscope/config.yaml`: configuración global
2. `.monoscope.yaml`: configuración local del proyecto (se busca hacia arriba desde el directorio actual)
3. Variables de entorno

{#Interactive-setup}
### Configuración interactiva

```sh
monoscope config init
```

{#Manual}
### Manual

```sh
monoscope config set project <project-name-or-uuid>
monoscope config set api_url https://your-self-hosted-instance.example.com
monoscope config get             # show all
monoscope config get project     # show one value
monoscope --json config get      # JSON output, suitable for piping
```

Claves válidas: `api_url`, `project`, `api_key`.

{#Environment-variables}
### Variables de entorno

| Variable | Descripción |
|---|---|
| `MONOSCOPE_API_KEY` | API key. Tiene prioridad sobre el token guardado. |
| `MONOSCOPE_PROJECT` | Proyecto predeterminado, por nombre o UUID. Se puede sobrescribir en cada invocación con `--project/-p`. |
| `MONOSCOPE_API_URL` | URL base de la API (predeterminada: `https://api.monoscope.tech`). Apúntala a `http://localhost:8080` para usar un servidor de desarrollo autoalojado. |
| `MONOSCOPE_FORCE_COLOR` | Ponla en `1` para conservar la tabla con colores cuando stdout va a un pipe (si no, la detección del pipe cambia a JSON). |
| `MONOSCOPE_DEBUG` | Ponla en `1` (o pasa `--debug`) para imprimir en stderr la URL y los parámetros de cada solicitud saliente. Con `--debug`, el servidor también incluye el texto crudo de la excepción SQL / Hasql en `error.details`. |

Los prompts interactivos se desactivan automáticamente cuando stdout no es una TTY, cuando
se define `CI=1` / `CLAUDE_CODE=1`, o cuando pasas cualquiera de `--json` / `--yaml` /
`--table` (precedencia: `--json` > `--yaml` > `--table`).

{#Shell-completions}
## Autocompletado de la shell

```sh
monoscope completion bash >> ~/.bashrc
monoscope completion zsh  >> ~/.zshrc
monoscope completion fish >> ~/.config/fish/completions/monoscope.fish
```

Las shells desconocidas terminan con código distinto de cero y un error claro, en lugar de emitir
en silencio un script de bash.

{#See-also}
## Ver también

- [Referencia de comandos](/docs/ai/cli/commands/): cada subcomando con ejemplos.
- [Pipelines agénticos](/docs/ai/cli/agentic/): el contrato JSON del que dependen los agentes.
- [Servidor MCP](/docs/ai/mcp/): la misma superficie por red, sin instalar nada.
