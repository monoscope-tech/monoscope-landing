---
sourceHash: ce7a1c2ee7f416a8cedadd201d8cc0494f5cac1e
title: "Installation et authentification"
---

{#Install-Authenticate}
# Installation et authentification

Un seul binaire statique pour Linux et macOS, x86_64 et arm64. Pas de runtime, pas de Docker, pas de gymnastique avec un gestionnaire de paquets : `curl | sh` et c’est fini.

{#Install}
## Installation

{#One-liner-recommended}
### En une ligne (recommandé)

```sh
curl https://monoscopehq.com/install.sh | sh
```

Le script :

1. Détecte votre plateforme (`linux-x86_64`, `linux-arm64`, `darwin-x86_64`, `darwin-arm64`).
2. Télécharge l’archive de release correspondante depuis GitHub.
3. Vérifie la somme de contrôle SHA256.
4. Installe `monoscope` dans `~/.local/bin` (modifiable avec `MONOSCOPE_INSTALL_DIR`).

{#Specific-version}
### Version précise

```sh
curl https://monoscopehq.com/install.sh | sh -s v1.2.3
```

{#Custom-install-location}
### Emplacement d’installation personnalisé

```sh
curl https://monoscopehq.com/install.sh | MONOSCOPE_INSTALL_DIR=/usr/local/bin sh
```

{#Upgrading}
### Mise à jour

Relancer le script d’installation met à jour vers la dernière release. Si le binaire est déjà à jour, le script se termine avec `already up to date`. Pour forcer la réinstallation de la même version, passez `--force` :

```sh
curl https://monoscopehq.com/install.sh | sh -s -- --force
```

{#Verify}
### Vérification

```sh
monoscope --version
monoscope --help
```

{#Authenticate}
## Authentification

{#Browser-based-login-interactive}
### Connexion par navigateur (interactive)

```sh
monoscope auth login
```

Ouvre votre navigateur, vous demande d’approuver un code d’appareil, puis écrit un jeton de session dans `~/.config/monoscope/tokens.json` (mode `0600`).

{#Several-projects-and-accounts}
### Plusieurs projets et comptes

Nécessite la CLI 0.6.35 ou ultérieure. Lancez `monoscope auth login` une fois par compte ; chaque connexion est conservée à côté des autres. Nommez ensuite le projet, et la CLI utilise la connexion qui y a accès :

```sh
monoscope projects list                      # every project, with its account
monoscope -p checkout-prod issues list       # by name or UUID
monoscope projects use checkout-prod         # set the default
```

Un nom ignore la casse et la ponctuation, et une partie du nom suffit si un seul projet correspond.
Une clé d’API n’atteint que son propre projet : en nommer un autre échoue.

{#Token-based-login-CI-non-interactive}
### Connexion par jeton (CI / non interactive)

Pour les pipelines de CI et tout environnement où ouvrir un navigateur n’est pas pratique, utilisez plutôt une clé d’API de longue durée. Générez-en une dans le dashboard (*Settings → API Keys*) ou avec la CLI elle-même une fois connecté :

```sh
monoscope api-keys create "ci-pipeline" -o json | jq -r .key
```

Puis :

```sh
monoscope auth login --token <api-key>
```

Ou passez-vous du fichier et transmettez la clé par l’environnement :

```sh
export MONOSCOPE_API_KEY=<api-key>
monoscope auth status
```

{#Status-logout}
### Statut et déconnexion

```sh
monoscope auth status     # human-readable
monoscope --json auth status   # {authenticated, method, api_url, project, accounts}
monoscope auth logout EMAIL    # end one account's login
monoscope auth logout     # end every login
```

```=html
<div class="callout">
  <i class="fa-solid fa-shield-halved"></i>
  <p><strong>Le mode non interactif est détecté automatiquement.</strong>
  Dès que stdout n’est pas un TTY, ou quand <code>CI=1</code> /
  <code>CLAUDE_CODE=1</code> est défini, ou que vous passez <code>--json</code> /
  <code>--yaml</code>, <code>auth login</code> sans <code>--token</code>
  se termine avec un code non nul au lieu de lancer une attente de 5 minutes sur un code d’appareil. Passez toujours
  un jeton pour une exécution sans surveillance.</p>
</div>
```

{#Configure}
## Configuration

La configuration est résolue dans cet ordre (la dernière source l’emporte) :

1. `~/.config/monoscope/config.yaml` : configuration globale
2. `.monoscope.yaml` : configuration locale au projet (recherchée en remontant depuis le répertoire courant)
3. Variables d’environnement

{#Interactive-setup}
### Configuration interactive

```sh
monoscope config init
```

{#Manual}
### Manuelle

```sh
monoscope config set project <project-name-or-uuid>
monoscope config set api_url https://your-self-hosted-instance.example.com
monoscope config get             # show all
monoscope config get project     # show one value
monoscope --json config get      # JSON output, suitable for piping
```

Clés valides : `api_url`, `project`, `api_key`.

{#Environment-variables}
### Variables d’environnement

| Variable | Description |
|---|---|
| `MONOSCOPE_API_KEY` | Clé d’API, prioritaire sur le jeton enregistré. |
| `MONOSCOPE_PROJECT` | Projet par défaut, par nom ou UUID, remplaçable à chaque appel avec `--project/-p`. |
| `MONOSCOPE_API_URL` | URL de base de l’API (par défaut : `https://api.monoscope.tech`). Pointez vers `http://localhost:8080` pour piloter un serveur de développement auto-hébergé. |
| `MONOSCOPE_FORCE_COLOR` | Mettez `1` pour garder la sortie en tableau colorée quand stdout est redirigé (sinon la détection automatique du pipe passe en JSON). |
| `MONOSCOPE_DEBUG` | Mettez `1` (ou passez `--debug`) pour afficher sur stderr l’URL et les paramètres de chaque requête sortante. Avec `--debug`, le serveur inclut aussi le texte brut des exceptions SQL / Hasql dans `error.details`. |

Les invites interactives sont désactivées automatiquement dès que stdout n’est pas un TTY, quand `CI=1` / `CLAUDE_CODE=1` est défini, ou quand vous passez l’une des options `--json` / `--yaml` / `--table` (priorité : `--json` > `--yaml` > `--table`).

{#Shell-completions}
## Complétion du shell

```sh
monoscope completion bash >> ~/.bashrc
monoscope completion zsh  >> ~/.zshrc
monoscope completion fish >> ~/.config/fish/completions/monoscope.fish
```

Un shell inconnu provoque une sortie avec un code non nul et une erreur claire, plutôt que l’émission silencieuse d’un script bash.

{#See-also}
## Voir aussi

- [Référence des commandes](/docs/ai/cli/commands/) : chaque sous-commande, avec des exemples.
- [Pipelines agentiques](/docs/ai/cli/agentic/) : le contrat JSON sur lequel s’appuient les agents.
- [Serveur MCP](/docs/ai/mcp/) : la même interface via le réseau, sans installation.
