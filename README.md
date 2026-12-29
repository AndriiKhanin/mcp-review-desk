<h1 id="mcp-review-desk">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/review-desk-still.webp">
    <img src="assets/review-desk.webp" width="100%" alt="MCP Review Desk — Changes in sight. Releases under control.">
  </picture>
</h1>

**Two calls passed. One invoice belongs to the wrong customer.**

[Try the interactive example](https://andriikhanin.github.io/mcp-review-desk/) · [Open the one-page report](docs/workflow-comparison.pdf) · [Request a review from €190](#one-project-two-ways-to-start)

An assistant reads customer `C-218`, then asks for their invoices. Both replies pass their individual checks. The second invoice belongs to `C-142`. A release that looks healthy could show one customer another customer's bill.

MCP Review Desk compares the records across approved calls, explains the mismatch and shows whether a fix holds under the same rules.

[![Fictional billing workflow with a mismatch on the second invoice and the forecast model spend](docs/preview.png)](https://andriikhanin.github.io/mcp-review-desk/)

## What changes after a fix?

| Agreed check | Reference | Update | Retest |
| --- | ---: | ---: | ---: |
| Individual reads | 2 of 2 | 2 of 2 | 2 of 2 |
| Invoice owners | Both match | **Row 2 differs** | Both match |
| Combined replies, limit 8,192 B | 164 B | **20,337 B** | 164 B |
| Combined read time, limit 800 ms | 280 ms | **920 ms** | 250 ms |
| Projected model spend, €100 monthly limit | €93.75 | **€487.50** | €81.25 |
| **Checks passed** | **6 of 6** | **2 of 6** | **6 of 6** |

These records, token counts and rates are fictional. The estimate repeats one sample 25,000 times per month. Move the volume slider in the example to see when each version crosses the budget. The [offline example](examples/billing-demo.html) works without an account or a connection. Choose **Download raw file** on GitHub and open it locally.

<details>
<summary>How the team investigates and retests the issue in Enterprise</summary>

The engineer sees the exact row and the two fields that disagree. The team can cap reply size and elapsed read time, rerun the checks and export them for CI. Spend checks use token counts supplied by the team and its chosen rates. The server alone cannot tell you the model bill.

![Enterprise showing two successful reads, the mismatched invoice and the monthly model budget](assets/workflow.png)

The release owner can follow failures across projects, open a specific check, assign a reviewer and require current evidence before a release.

![Enterprise showing six fictional projects, check history, a blocked release and its owner](assets/overview.png)

*Enterprise 2.0 RC4. All examples use fictional data.*

</details>

## When permissions or fields change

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
| Evidence | Local, redacted inputs | Approved read-only cases, linked records, size and timing limits |
| Review | Compare reports using the CLI and offline desk | Track changes, assign reviews, check model budgets offline and enforce release criteria in CI |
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
