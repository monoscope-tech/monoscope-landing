---
title: Slack
ogTitle: Slack Integration - Alerts and AI Investigations in Slack
date: 2026-12-04
updatedDate: 2026-12-04
menuWeight: 1
---

# Slack

The monoscope Slack app posts your project's alerts and incident summaries to Slack, and answers questions about your logs, traces and errors where your team already talks.

```=html
<div class="flex items-center gap-3 mt-6 mb-8 flex-wrap not-prose">
  <a href="https://app.monoscope.tech" class="btn btn-primary sm:w-48" target="_blank" rel="noopener noreferrer">Get started</a>
  <a href="mailto:hello@monoscope.tech" class="btn btn-secondary sm:w-48">Contact support</a>
</div>
```

## Install the App

You install the app from a monoscope project. You need a monoscope account and admin access to the project.

1. Sign in at [app.monoscope.tech](https://app.monoscope.tech).
2. Open **Settings** → **Integrations**.
3. Click **Connect Slack agent**.
4. In Slack, select the channel for alerts and click **Allow**.
5. Back in monoscope, add more channels under **Slack channels**, then click **Save changes**.
6. In Slack, invite `@Monoscope` to each channel, for example with `/invite @Monoscope`.

To send a project's alerts to a different channel, run `/monoscope-here` in that channel. You must be a project admin.

To try it without your own data, a project admin can connect Slack to the [public demo project](https://app.monoscope.tech/p/00000000-0000-0000-0000-000000000000/).

## Screenshots

```=html
<div class="space-y-8">
  <figure>
    <img src="/assets/img/integrations/slack/alerts.png" alt="A Slack channel with monoscope alerts: a new TypeError with its stack trace and error chart, a p95 latency monitor alert, and a resolved message" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Alerts in a channel</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/mention-thread.png" alt="A question to @Monoscope in a channel, answered in its thread with the failing endpoint, the error, the likely cause and links to the issue and trace" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>An answer in a thread</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/assistant-pane.png" alt="The Monoscope assistant pane with suggested prompts and an answer that lists the slowest endpoints" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>The assistant pane</figcaption>
  </figure>
  <figure>
    <img src="/assets/img/integrations/slack/slash-commands.png" alt="The /monoscope-here confirmation in a channel, then a /monoscope question answered with an error chart" width="1600" height="1000" loading="lazy" decoding="async" class="rounded-lg border border-strokeWeak">
    <figcaption>Slash commands</figcaption>
  </figure>
</div>
```

## What the App Does

- **Alerts and incidents.** Posts alerts and incident summaries to the channels you choose.
- **Answers questions.** Mention `@Monoscope` in a channel or thread, send it a direct message, or open it in the Slack assistant pane. It investigates your logs, traces and errors and replies in the thread. See [AI SRE](/docs/ai/ai-sre/).
- **Slash commands.** `/monoscope` asks monoscope a question about your project. `/monoscope-here` links the current channel to your project for alerts.

### Link Your Slack Account

monoscope answers only for people who are members of the project. The first time you mention the app or send it a message, it sends you a private link. Open it, sign in to monoscope and choose a project. The link works once and expires after 15 minutes. Each answer uses your current project access.

### Search Earlier Slack Discussion

With your consent, monoscope can search the Slack messages that you can see, to cite earlier discussion during an investigation. This uses Slack's MCP server and is off by default.

- To connect, run `/monoscope search connect` and approve read access in Slack.
- monoscope uses your own Slack access, so it sees only what you can see. It cannot post or edit messages with this access.
- To disconnect, run `/monoscope search disconnect`. If you revoke the access in Slack, monoscope deletes your stored token.

## Permissions

### Bot Scopes

| Scope | Why monoscope needs it |
|---|---|
| `app_mentions:read` | See messages that mention `@Monoscope`, so it can answer them. |
| `assistant:write` | Work in the Slack assistant pane and show its status while it investigates. |
| `channels:history`, `groups:history` | Read the thread you ask in, so a follow-up has its context. |
| `im:history`, `mpim:history` | Read direct and group messages sent to monoscope. |
| `channels:read`, `groups:read`, `im:read`, `mpim:read` | List channels so you can choose where alerts go, and check where a message came from. |
| `chat:write` | Post alerts, incident summaries and answers. |
| `chat:write.public` | Post alerts to public channels that you choose. |
| `commands` | Add the `/monoscope` and `/monoscope-here` commands. |
| `incoming-webhook` | Post alerts to the channel that you select during install. |

### User Scopes

monoscope requests these only when a user links their Slack account or connects Slack search.

| Scope | Why monoscope needs it |
|---|---|
| `channels:history`, `groups:history`, `im:history`, `mpim:history` | Read threads that you can see, to cite them in your investigation. |
| `search:read.public`, `search:read.private`, `search:read.im`, `search:read.mpim` | Search messages that you can see, to find earlier discussion. |
| `openid`, `profile` | Identify which Slack user is linking their account. |

## Data Handling

monoscope stores:

- **The workspace connection:** workspace ID and name, the bot token, alert channel IDs and names, the incoming webhook URL and the granted scopes.
- **Slack events:** the events that Slack sends to the app, including messages in channels the app is a member of. monoscope acts only on mentions, direct messages, commands and threads where it is already investigating.
- **Account links:** your Slack user ID and workspace ID, linked to your monoscope user and project.
- **Investigations:** the question, the answer and the evidence, saved as a conversation in the project.
- **Slack search access:** your personal Slack token, encrypted, only if you connect Slack search.

To answer a question, monoscope sends the question, its thread and the project data it finds to an AI model provider (see [Sub-processors](/privacy-policy/#Sub-processors-and-Data-Sharing)). Alerts can include user names and emails from your telemetry; to turn this off, see [User Identity in Alerts](/docs/dashboard/settings-pages/integrations/#User-Identity-in-Alerts).

monoscope does not use your data or Slack data to train AI models, and does not sell your data. For retention and deletion, see the [Privacy Policy](/privacy-policy/).

## Uninstall

Do one of these:

- In Slack, open **Settings & administration** → **Manage apps**, select **Monoscope**, open **Configuration** and click **Remove App**.
- In monoscope, open **Settings** → **Integrations** and click **Disconnect** next to Slack. This deletes the stored workspace connection.

To delete other stored data, email [hello@monoscope.tech](mailto:hello@monoscope.tech).

## Support

Email [hello@monoscope.tech](mailto:hello@monoscope.tech). You do not need a monoscope account to contact us.
