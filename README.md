<h1 id="mcp-review-desk">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/review-desk-still.webp">
    <img src="assets/review-desk.webp" width="100%" alt="MCP Review Desk — Changes in sight. Releases under control.">
  </picture>
</h1>

**Know what changed before you ship an MCP server.**

[Walk through a release](examples/release.md) · [Try the free suite](https://github.com/AndriiKhanin/mcp-agent-security-test-suite) · [Get a release review from €190](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20pilot&body=Team%3A%20%0AWorkflow%20to%20check%3A%20%0ATime%20zone%3A%20)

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

<details>
<summary>See how a successful reply can send a ticket to the wrong company</summary>

In this fictional support example, the contact belongs to `CO-617`, but the server returns company `CO-802`. The second ticket also has no owner. Four of six checks pass. The two failures show which fields to fix.

![Offline response tests showing a company ID mismatch and a missing owner on the second ticket](assets/response-tests.png)

After both fixes, all six checks pass. The team can export the rules and rerun them in CI using its own test responses. The offline example makes no server calls.

</details>

## Pick a starting point

| | [Free suite](https://github.com/AndriiKhanin/mcp-agent-security-test-suite) | Enterprise |
| --- | --- | --- |
| Best fit | One engineer reviewing a release | Teams that need repeatable checks and independent approval |
| Evidence | Local, redacted inputs | Approved server connections and agreed read-only cases |
| Review | Compare reports using the CLI and offline desk | Track changes, assign owners and require passing evidence in CI |
| Operations | Run in your own environment | Project access, signed summaries, scheduled backups and an offline edition |

The public suite is open source. [Build the free offline desk](https://github.com/AndriiKhanin/mcp-agent-security-test-suite/tree/a3a28b002b83a2ba00fef1a559d09358cb6f1376/desk) to compare a change locally. It opens in English and works without an account or a network connection.

Enterprise is privately distributed for evaluation and licensed deployment. Compatibility results come from your client tests. A passing check covers the agreed cases only.

## One project, two ways to start

| Service | One-time price | What your team keeps |
| --- | ---: | --- |
| Release review | €190 | A report with the expected and observed behavior, impact and next step for each mismatch. One retest within 30 days is included. |
| CI setup and handover | €590 total | Everything in the review, plus reusable tests, one configured CI pipeline and a walkthrough so your team can rerun the checks. Includes a 30-day Enterprise evaluation. |

We agree on one authorized MCP server and one release workflow before connecting. We check up to two read-only examples on synthetic data and one restriction if your policy source supports it. A denied operation is skipped. When the evidence is missing, we mark the restriction as unverified.

The setup price includes the review. The evaluation starts when the new workspace is created. Annual Enterprise licensing and ongoing support are separate. No automatic renewal.

**[Discuss a review by email](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20pilot&body=Team%3A%20%0AWorkflow%20to%20check%3A%20%0ATime%20zone%3A%20)** or write to **contact@khanincreative.com**. Tell us which workflow you need to keep working and your time zone. Leave out credentials, server addresses, logs and customer records.

[Share private feedback](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20feedback&body=What%20worked%3A%20%0AWhat%20was%20unclear%3A%20%0AWhat%20would%20make%20this%20useful%20for%20your%20next%20release%3A%20) · [Open a public product suggestion](https://github.com/AndriiKhanin/mcp-review-desk/issues/new?template=feedback.yml)

Khanin Creative · MCP Review Desk
