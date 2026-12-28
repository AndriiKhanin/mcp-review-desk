# MCP Review Desk

**Know what changed before you ship an MCP server.**

[Walk through a release](examples/release.md) · [Try the free suite](https://github.com/AndriiKhanin/mcp-agent-security-test-suite) · [Request a €590 pilot](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20pilot&body=Team%3A%20%0AWorkflow%20to%20check%3A%20%0ATime%20zone%3A%20) · [По-русски](README.ru.md)

Your AI assistant could read a record yesterday. Today the server still responds, but the role has lost access and a field has disappeared. Would your release pipeline notice?

MCP Review Desk helps engineering teams check the workflows their assistants rely on. Compare the latest build with your agreed examples, see the cause of each mismatch and hold the release until the evidence is current.

![MCP Review Desk Enterprise showing a demo review queue, open issues and release history for six fictional projects](assets/overview.png)

*Enterprise 2.0 release candidate. The screenshot uses fictional data.*

## What would block a release?

| Agreed check | Observed after the update | Release impact |
| --- | --- | --- |
| Read a total | The expected field is missing | A dependent workflow can no longer read the total |
| Read a label | The customer's policy now denies access | The operation is skipped and the changed permission is flagged |
| Keep private notes restricted | The policy still denies access | The decision is confirmed without invoking the restricted operation |

These results come from an isolated test server. [See the before-and-after report and retest steps](examples/release.md).

## Pick a starting point

| | [Free suite](https://github.com/AndriiKhanin/mcp-agent-security-test-suite) | Enterprise |
| --- | --- | --- |
| Best fit | One engineer reviewing a release | Teams that need repeatable checks and independent approval |
| Evidence | Local, redacted inputs | Approved server connections and agreed read-only cases |
| Review | Compare reports using the CLI and offline desk | Track changes, assign owners and require passing evidence in CI |
| Operations | Run in your own environment | Project access, signed summaries, scheduled backups and an offline edition |

The public suite is open source. Enterprise is privately distributed for evaluation and licensed deployment. Compatibility results come from your client tests. A passing check covers the agreed cases only.

## Guided pilot · €590

We work with your team on **one authorized MCP server and one release workflow**. The pilot includes a fresh 30-day evaluation, up to two agreed reads, one permission decision where your access system supports it, a findings review and one retest. You receive a report with expected and observed behavior, the likely impact and the next action for each mismatch.

We confirm scope and data boundaries with you before any connection. The pilot is a one-time service. Annual licensing is quoted separately. There is no automatic renewal.

**[Request a pilot by email](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20pilot&body=Team%3A%20%0AWorkflow%20to%20check%3A%20%0ATime%20zone%3A%20)** or write to **contact@khanincreative.com**. Tell us which workflow you need to keep working and your time zone. Leave out credentials, server addresses, logs and customer records.

[Share private feedback](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20feedback&body=What%20worked%3A%20%0AWhat%20was%20unclear%3A%20%0AWhat%20would%20make%20this%20useful%20for%20your%20next%20release%3A%20) · [Open a public product suggestion](https://github.com/AndriiKhanin/mcp-review-desk/issues/new?template=feedback.yml)

Khanin Creative · MCP Review Desk
