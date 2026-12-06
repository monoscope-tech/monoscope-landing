# Invite: Changelog Live, November release (Kit + Luma)

| Field        | Value                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Subject      | `[···] Live Dec 3: from alert to merged fix`                                                                                                     |
| Preview text | Routines, impact reviews with proofs, and auto-fix, shown on real data. 1 hour, free.                                                            |
| From         | Monoscope Team                                                                                                                                   |
| Send         | Mon Nov 30 or Tue Dec 1, around 12:00 CET. Reminder on Dec 3 at 12:00 CET (2 h before) to non-registrants only if Kit can segment by link click. |
| Register     | <https://luma.com/15xpwl3v>                                                                                                                      |
| Site page    | <https://monoscopehq.com/events/changelog-live-2026-12/>                                                                                         |
| Status       | Kit draft created: <https://app.kit.com/campaigns/27341230/draft> (unsent). Luma cover: brand/events/2026-12-changelog-live-luma-cover.jpg       |

---

![Changelog Live, Dec 3: routines, impact reviews with proofs, and auto-fix](https://monoscopehq.com/events/changelog-live-2026-12/cover.jpg)

Hi {{ subscriber.first_name | default: "there" }},

Happy thanksgiving to those who celebrate it. And Happy weekend to the rest of us. This last month has been a busy one. We shipped a lot and have even more planned.

Next thursday December 3, 2026, we will host a November changelog livestream to highlight some exciting new releases. Some of the items to be showcased are:

1. Proofs and Impact reviews
   Monoscope can execute your pull requests and post visual evidence that it does what it says it does and doesnt break production. We attach screenshots, screen recordings, teletry and dashboard charts, etc as pull request coments.

Examples:

- UI looks like it should
- Performance imrovement is actually measurable
- API change shows the expected changes
- CLI change works

1. Autofix & Autoimprovement Routines
   When an error or issue is detected by monoscope, you get a pull request automatically which fixes said issue.
   Monoscope constantly finds more items to auto improve, such as slow queries, slow endpoints, N+1 queries, security holes, etc. These are powered by the new Monoscope AI routine features, which are classes of operational tasks monoscope can perform on a schedule or triggered by different prompts.

2. Monoscope slack and Whatsapp agents

Monoscope agents are now teammates you can put to work, wherever your team is. You can ask questions & have them respond based on the context they have available from your logs, metrics, traces, issues, agent conversations, history, dashboards, etc.

Please join our community call next week with any questions you have. Or simply reply this email and I will be happy to answer your questions.

Happy production crafting!

--
Anthony

**[Save your seat →](https://luma.com/15xpwl3v)**

Can't make it? Register anyway and we'll send you the recording.

---

## Luma "Invite guests" message

> Victoria and I are showing what shipped in monoscope in November, live: routines, impact reviews with proofs, and auto-fix, from alert to merged PR on real data. Thursday Dec 3, 9:00 AM EST, one hour, free. Register and you'll get the recording even if you can't make it. — Anthony

## Luma description (paste into the event)

Every month the engineers who build monoscope show what shipped, live, in a real project. This month: three features that take an issue from "something's wrong" to a merged fix.

- **Routines:** AI reviews that run on a schedule. One checks for errors that came back after a deploy, another for services that stopped sending data. Each posts what it found, with the queries behind it.
- **Impact reviews and proofs:** on every pull request, monoscope reads the diff against production telemetry and flags reliability and performance risks. When a change needs evidence, comment "@monoscope prove it" and it runs the same request, test or browser flow on the base branch and on your branch, in separate VMs, and records the before and after.
- **Auto-fix:** the AI SRE reads the failing request, finds the cause and opens a pull request with the fix.

We'll take one real incident from alert to merged PR, then answer your questions live. Bring a setup question too.

Free. Everyone who registers gets the recording.

Hosts: Victoria Lee and Anthony Alaribe (founder of monoscope).

Suggested Luma title: **monoscope Changelog Live: routines, impact reviews with proofs, and auto-fix**
