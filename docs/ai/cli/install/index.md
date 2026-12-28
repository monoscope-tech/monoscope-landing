---
title: Install & Authenticate
date: 2026-05-02
updatedDate: 2026-12-28
faLogo: download
menuWeight: 1
---

# Install & Authenticate

A single static binary on Linux and macOS, x86_64 and arm64. No runtime,
no Docker, no package-manager dance — `curl | sh` and you're done.

## Install

### One-liner (recommended)

```sh
curl https://monoscopehq.com/install.sh | sh
```

The script:

1. Detects your platform (`linux-x86_64`, `linux-arm64`, `darwin-x86_64`, `darwin-arm64`).
2. Downloads the matching release archive from GitHub.
3. Verifies the SHA256 checksum.
4. Installs `monoscope` into `~/.local/bin` (override with `MONOSCOPE_INSTALL_DIR`).

### Specific version

```sh
curl https://monoscopehq.com/install.sh | sh -s v1.2.3
```

### Custom install location

```sh
curl https://monoscopehq.com/install.sh | MONOSCOPE_INSTALL_DIR=/usr/local/bin sh
```

### Upgrading

Re-running the install script upgrades to the latest release. If the binary
is already current the script exits with `already up to date`. To force-reinstall
the same version, pass `--force`:

```sh
curl https://monoscopehq.com/install.sh | sh -s -- --force
```

### Verify

```sh
monoscope --version
monoscope --help
```

## Authenticate

### Browser-based login (interactive)

```sh
monoscope auth login
```

Opens your browser, prompts you to approve a device code, then writes a
session token to `~/.config/monoscope/tokens.json` (mode `0600`).

### Several projects and accounts

Requires CLI 0.6.35 or later. Run `monoscope auth login` once per account; each login is kept beside the others. Then name the project, and the CLI uses the login that has it:

```sh
monoscope projects list                      # every project, with its account
monoscope -p checkout-prod issues list       # by name or UUID
monoscope projects use checkout-prod         # set the default
```

A name ignores case and punctuation, and part of a name works if only one project matches.
An API key reaches only its own project, so naming another one fails.

### Token-based login (CI / non-interactive)

For CI pipelines and any environment where opening a browser is impractical,
use a long-lived API key instead. Generate one in the dashboard
(*Settings → API Keys*) or via the CLI itself once you've logged in:

```sh
monoscope api-keys create "ci-pipeline" -o json | jq -r .key
```

Then:

```sh
monoscope auth login --token <api-key>
```

Or skip the file altogether and pass it through environment:

```sh
export MONOSCOPE_API_KEY=<api-key>
monoscope auth status
```

### Status & logout

```sh
monoscope auth status     # human-readable
monoscope --json auth status   # {authenticated, method, api_url, project, accounts}
monoscope auth logout EMAIL    # end one account's login
monoscope auth logout     # end every login
```

```=html
<div class="callout">
  <i class="fa-solid fa-shield-halved"></i>
  <p><strong>Non-interactive mode is auto-detected.</strong>
  Whenever stdout isn't a TTY — or when <code>CI=1</code> /
  <code>CLAUDE_CODE=1</code> is set, or you pass <code>--json</code> /
  <code>--yaml</code> — <code>auth login</code> without <code>--token</code>
  exits non-zero rather than launching a 5-minute device-code poll. Always pass
  a token when running unattended.</p>
</div>
```

## Configure

Configuration is resolved in this order (later wins):

1. `~/.config/monoscope/config.yaml` — global config
2. `.monoscope.yaml` — project-local config (searched up from cwd)
3. Environment variables

### Interactive setup

```sh
monoscope config init
```

### Manual

```sh
monoscope config set project <project-name-or-uuid>
monoscope config set api_url https://your-self-hosted-instance.example.com
monoscope config get             # show all
monoscope config get project     # show one value
monoscope --json config get      # JSON output, suitable for piping
```

Valid keys: `api_url`, `project`, `api_key`.

### Environment variables

| Variable | Description |
|---|---|
| `MONOSCOPE_API_KEY` | API key — takes precedence over stored token. |
| `MONOSCOPE_PROJECT` | Default project, by name or UUID — overridable per-invocation with `--project/-p`. |
| `MONOSCOPE_API_URL` | API base URL (default: `https://api.monoscope.tech`). Point at `http://localhost:8080` to drive a self-hosted dev server. |
| `MONOSCOPE_FORCE_COLOR` | Set to `1` to keep colored table output when stdout is piped (otherwise the pipe auto-detect switches to JSON). |
| `MONOSCOPE_DEBUG` | Set to `1` (or pass `--debug`) to print every outgoing request URL and params to stderr. With `--debug`, the server also includes raw SQL / Hasql exception text under `error.details`. |

Non-interactive prompts are auto-disabled whenever stdout isn't a TTY, or when
`CI=1` / `CLAUDE_CODE=1` is set, or you pass any of `--json` / `--yaml` /
`--table` (precedence: `--json` > `--yaml` > `--table`).

## Shell completions

```sh
monoscope completion bash >> ~/.bashrc
monoscope completion zsh  >> ~/.zshrc
monoscope completion fish >> ~/.config/fish/completions/monoscope.fish
```

Unknown shells exit non-zero with a clear error rather than silently emitting
a bash script.

## See also

- [Command Reference](/docs/ai/cli/commands/) — every subcommand with examples.
- [Agentic Pipelines](/docs/ai/cli/agentic/) — the JSON contract agents rely on.
- [MCP Server](/docs/ai/mcp/) — same surface over the network, no install required.
