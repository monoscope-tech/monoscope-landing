# Invite: Changelog Live, November release (Kit + Luma)

| Field        | Value                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Subject      | `[···] Live Dec 3: PR proofs, auto-fix and agents in Slack`                                                                                       |
| Preview text | November's release, live: PRs that prove themselves, errors that fix themselves, agents in Slack and WhatsApp.                                 |
| From         | Anthony at monoscope                                                                                                                                   |
| Send         | Mon Nov 30 or Tue Dec 1, around 12:00 CET. Reminder on Dec 3 at 13:00 CET (2 h before) to non-registrants only if Kit can segment by link click. |
| Register     | <https://luma.com/15xpwl3v>                                                                                                                      |
| Site page    | <https://monoscopehq.com/events/changelog-live-2026-12/>                                                                                         |
| Status       | Kit draft created: <https://app.kit.com/campaigns/27341230/draft> (unsent). Luma cover: brand/events/2026-12-changelog-live-luma-cover.jpg       |

---

![Changelog Live, Dec 3: PR proofs, auto-fix, and agents in Slack and WhatsApp](https://monoscopehq.com/events/changelog-live-2026-12/cover.jpg)

Hi {{ subscriber.first_name | default: "there" }},

We shipped three big things in November, and this Thursday, **December 3 at 9:00 AM EST (15:00 CET)**, Victoria and I will demo all of them live in a real project. No slides, one hour, with Q&A at the end.

**[Save your seat →](https://luma.com/15xpwl3v)**

Here's what we'll show:

**1. PR proofs and impact reviews**

monoscope runs your checks on the merge base and on your branch, reads production telemetry for the code you changed, and posts the evidence as PR comments: screenshots, screen recordings, telemetry and dashboard charts. You see that:

- the UI renders as expected
- the latency drop holds under the same benchmark
- the API returns the right payload
- the CLI or migration check passes

![monoscope PR comments with before-and-after evidence for UI, API, performance and CLI changes](https://monoscopehq.com/events/changelog-live-2026-12/proofs.gif)

**2. Auto-fix and auto-improvement routines**

When monoscope detects an error, it finds the request that caused it and opens a pull request with the fix. Routines keep finding more to improve, like slow queries, slow endpoints, N+1 queries and leaked secrets, on a schedule or when a prompt triggers them.

![An error becomes an issue, monoscope opens the fix PR, and a weekly routine opens four more improvement PRs](https://monoscopehq.com/events/changelog-live-2026-12/autofix.gif)

**3. monoscope agents in Slack and WhatsApp**

The agents are now teammates you can put to work wherever your team is. Ask a question and they answer from your logs, metrics, traces, issues, dashboards and past conversations, with links to the evidence.

![monoscope agent answering in Slack, then on WhatsApp](https://monoscopehq.com/events/changelog-live-2026-12/agents.gif)

Bring a noisy alert or a routine you'd like to automate, and we'll work through it live. Or reply to this email with your questions and I'll answer directly.

**[Save your seat →](https://luma.com/15xpwl3v)**

Can't make it? Register anyway and we'll send you the recording.

See you Thursday,
Anthony

---

## Luma "Invite guests" message

> On Thursday, Dec 3 at 9:00 AM EST (15:00 CET), Victoria and I are demoing November's monoscope release live: PR proofs and impact reviews, auto-fix and auto-improvement routines, and agents in Slack and WhatsApp. One hour, free, no slides. Register to get the recording even if you can't make it. — Anthony

## Luma description (paste into the event)

Every month the engineers who build monoscope demo what shipped, live in a real project, no slides. This month:

- **PR proofs and impact reviews:** monoscope runs your pull request on the merge base and on your branch, then posts the evidence in the PR comments: UI screenshots and recordings, latency before and after, API response diffs and CLI checks. You see that it does what it says and doesn't break production.
- **Auto-fix and auto-improvement routines:** when monoscope detects an error, it finds the request that caused it and opens a pull request with the fix. Routines keep finding more to improve, like slow queries, slow endpoints, N+1s and leaked secrets, on a schedule or triggered by a prompt.
- **Agents in Slack and WhatsApp:** ask where your team already talks. The agent answers from your logs, metrics, traces, issues, dashboards and past conversations, with links to the evidence.

Bring a noisy alert or a routine you'd like to automate, and we'll work through it in the Q&A.

One hour, free. Everyone who registers gets the recording.

Hosts: Victoria Lee and Anthony Alaribe (founder of monoscope).

Luma title: **monoscope Changelog Live: PR proofs, auto-fix, and Slack & WhatsApp agents**
