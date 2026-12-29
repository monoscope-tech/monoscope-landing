---
sourceHash: ce7a1c2ee7f416a8cedadd201d8cc0494f5cac1e
title: Instalação e autenticação
---

{#Install-Authenticate}
# Instalação e autenticação

Um único binário estático para Linux e macOS, x86_64 e arm64. Sem runtime,
sem Docker, sem malabarismo com gerenciador de pacotes: `curl | sh` e pronto.

{#Install}
## Instalação

{#One-liner-recommended}
### Em uma linha (recomendado)

```sh
curl https://monoscopehq.com/install.sh | sh
```

O script:

1. Detecta a sua plataforma (`linux-x86_64`, `linux-arm64`, `darwin-x86_64`, `darwin-arm64`).
2. Baixa do GitHub o arquivo de release correspondente.
3. Verifica o checksum SHA256.
4. Instala o `monoscope` em `~/.local/bin` (mude com `MONOSCOPE_INSTALL_DIR`).

{#Specific-version}
### Versão específica

```sh
curl https://monoscopehq.com/install.sh | sh -s v1.2.3
```

{#Custom-install-location}
### Local de instalação personalizado

```sh
curl https://monoscopehq.com/install.sh | MONOSCOPE_INSTALL_DIR=/usr/local/bin sh
```

{#Upgrading}
### Atualização

Rodar o script de instalação de novo atualiza para a release mais recente. Se o binário
já estiver atualizado, o script termina com `already up to date`. Para forçar a reinstalação
da mesma versão, passe `--force`:

```sh
curl https://monoscopehq.com/install.sh | sh -s -- --force
```

{#Verify}
### Verificação

```sh
monoscope --version
monoscope --help
```

{#Authenticate}
## Autenticação

{#Browser-based-login-interactive}
### Login pelo navegador (interativo)

```sh
monoscope auth login
```

Abre o seu navegador, pede que você aprove um código de dispositivo e depois grava um
token de sessão em `~/.config/monoscope/tokens.json` (modo `0600`).

{#Several-projects-and-accounts}
### Vários projetos e contas

Requer a CLI 0.6.35 ou posterior. Rode `monoscope auth login` uma vez para cada conta; cada login fica guardado ao lado dos outros. Depois, informe o projeto, e a CLI usa o login que tem acesso a ele:

```sh
monoscope projects list                      # every project, with its account
monoscope -p checkout-prod issues list       # by name or UUID
monoscope projects use checkout-prod         # set the default
```

O nome ignora maiúsculas, minúsculas e pontuação, e parte do nome funciona se apenas um projeto corresponder.
Uma API key só acessa o próprio projeto, então informar outro falha.

{#Token-based-login-CI-non-interactive}
### Login por token (CI / não interativo)

Em pipelines de CI e em qualquer ambiente onde abrir um navegador não é prático,
use uma API key de longa duração. Gere uma no dashboard
(*Settings → API Keys*) ou pela própria CLI depois de fazer login:

```sh
monoscope api-keys create "ci-pipeline" -o json | jq -r .key
```

Depois:

```sh
monoscope auth login --token <api-key>
```

Ou dispense o arquivo e passe a chave por variável de ambiente:

```sh
export MONOSCOPE_API_KEY=<api-key>
monoscope auth status
```

{#Status-logout}
### Status e logout

```sh
monoscope auth status     # human-readable
monoscope --json auth status   # {authenticated, method, api_url, project, accounts}
monoscope auth logout EMAIL    # end one account's login
monoscope auth logout     # end every login
```

```=html
<div class="callout">
  <i class="fa-solid fa-shield-halved"></i>
  <p><strong>O modo não interativo é detectado automaticamente.</strong>
  Sempre que o stdout não é um TTY, ou quando <code>CI=1</code> /
  <code>CLAUDE_CODE=1</code> está definido, ou você passa <code>--json</code> /
  <code>--yaml</code>, o <code>auth login</code> sem <code>--token</code>
  sai com código diferente de zero em vez de iniciar uma espera de 5 minutos pelo código de dispositivo. Sempre passe
  um token ao rodar sem supervisão.</p>
</div>
```

{#Configure}
## Configuração

A configuração é resolvida nesta ordem (a última vence):

1. `~/.config/monoscope/config.yaml`: configuração global
2. `.monoscope.yaml`: configuração local do projeto (procurada a partir do diretório atual, subindo)
3. Variáveis de ambiente

{#Interactive-setup}
### Configuração interativa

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

Chaves válidas: `api_url`, `project`, `api_key`.

{#Environment-variables}
### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `MONOSCOPE_API_KEY` | API key. Tem precedência sobre o token armazenado. |
| `MONOSCOPE_PROJECT` | Projeto padrão, por nome ou UUID. Pode ser sobrescrito em cada execução com `--project/-p`. |
| `MONOSCOPE_API_URL` | URL base da API (padrão: `https://api.monoscope.tech`). Aponte para `http://localhost:8080` para usar um servidor de desenvolvimento hospedado por você. |
| `MONOSCOPE_FORCE_COLOR` | Defina como `1` para manter a tabela colorida quando o stdout vai para um pipe (caso contrário, a detecção de pipe muda para JSON). |
| `MONOSCOPE_DEBUG` | Defina como `1` (ou passe `--debug`) para imprimir no stderr a URL e os parâmetros de cada requisição enviada. Com `--debug`, o servidor também inclui o texto bruto de exceções de SQL / Hasql em `error.details`. |

Os prompts interativos são desativados automaticamente sempre que o stdout não é um TTY, quando
`CI=1` / `CLAUDE_CODE=1` está definido ou quando você passa `--json` / `--yaml` /
`--table` (precedência: `--json` > `--yaml` > `--table`).

{#Shell-completions}
## Autocompletar do shell

```sh
monoscope completion bash >> ~/.bashrc
monoscope completion zsh  >> ~/.zshrc
monoscope completion fish >> ~/.config/fish/completions/monoscope.fish
```

Shells desconhecidos saem com código diferente de zero e um erro claro, em vez de emitir
um script de bash sem avisar.

{#See-also}
## Veja também

- [Referência de comandos](/docs/ai/cli/commands/): todos os subcomandos, com exemplos.
- [Pipelines agênticos](/docs/ai/cli/agentic/): o contrato JSON em que os agentes confiam.
- [Servidor MCP](/docs/ai/mcp/): a mesma interface pela rede, sem instalar nada.
