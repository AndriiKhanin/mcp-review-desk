<h1 id="mcp-review-desk">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/review-desk-still.webp">
    <img src="assets/review-desk.webp" width="100%" alt="MCP Review Desk — Changes in sight. Releases under control.">
  </picture>
</h1>

**Two calls passed. One invoice belongs to the wrong customer.**

[Try the interactive example](https://andriikhanin.github.io/mcp-review-desk/) · [Watch the 85-second review](https://andriikhanin.github.io/mcp-review-desk/routing.html) · [Build one free test](https://andriikhanin.github.io/mcp-review-desk/check.html) · [Open the one-page report](docs/workflow-comparison.pdf) · [Request a review from €190](#one-project-two-ways-to-start)

[MCP monitoring from €29 per month](https://andriikhanin.github.io/mcp-review-desk/enterprise.html) · [Pilot and CI handover](https://andriikhanin.github.io/mcp-review-desk/enterprise.html#services) · [Try Enterprise](https://andriikhanin.github.io/mcp-review-desk/enterprise-demo.html#demo) · [Read the public methodology](https://andriikhanin.github.io/mcp-review-desk/enterprise-demo.html#method)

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

*These two workspace screenshots show Enterprise 2.0 RC4. [Watch the RC5 review](https://andriikhanin.github.io/mcp-review-desk/routing.html). All examples use fictional data.*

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

## Hand over an integration with evidence

**24 reads passed. Six invoices were wrong.** We ran a second example against a local MCP server backed by SQLite. One update repeated items shipped in two parts and dropped items with no shipment. A €35 duplicate hid a missing €35 item. Both the line count and the €78 total still matched on that invoice.

The invoice update passed 80 of 96 checks. The corrected query passed all 96 on the same twelve fictional invoices. Amounts are synthetic. Enterprise can require this kind of trial before release. A trusted CI job reports counts and a file digest for the current build. An independent reviewer matches the approved plan and results locally. The release vote remains separate.

[Explore the three examples](https://andriikhanin.github.io/mcp-review-desk/partners.html) · [Read the two-page report](docs/partner-review.pdf) · [Propose a partner pilot](https://andriikhanin.github.io/mcp-review-desk/partners.html#pilot)

## Watch an Enterprise RC5 review from start to finish

A local Memory MCP server answered all 12 reads in the update. Search and ticket details agreed. Two of six synthetic tickets still went to the wrong team. The importer matched rows by position, so a change in order swapped two assignments. Matching by ticket ID took the retest from 40 to 42 checks passed.

[Watch the recording](https://andriikhanin.github.io/mcp-review-desk/routing.html) · [Read the brief](docs/routing-brief.pdf) · [Open the report](docs/routing-review.pdf) · [Test one field for free](https://andriikhanin.github.io/mcp-review-desk/check.html#routing)

The three stages used 36 local reads and 18 separate Casbin decisions. No restricted calls were sent. The unsigned example shows a data mapping issue in the test importer. Server-side authorization and customer deployments are outside its scope.

In a separate local release exercise, the corrected build passed three consecutive trials. A second test account verified the evidence and cast a separate vote. Revoking the CI submission key then held the same build with all 42 conditions still satisfied. Its earlier signed approval remained a record of the past decision.

## Which price does the client see?

The same MCP reply returned €21 for a cap in structured data and €63 in text. One formatter matched products by row position after a reorder. The fix matched by product ID. In a separate check, seven client paths agreed on the results of five workflows across three releases and 840 reads.

[Compare the seven paths](https://andriikhanin.github.io/mcp-review-desk/lab.html) · [Run the two-product example](docs/price-lab.mjs)

```sh
node docs/price-lab.mjs --client local
```

The example needs Node.js 22.18 or later and uses local arrays. It starts three small MCP servers in turn, reads one synthetic price list from each and checks both products. To connect your own local client, use `node docs/price-lab.mjs --stdio update`, then call `list_prices` with `{"sample":"Store-02"}`. Use `retest` for the corrected version.

Want to try an SDK you already use? Put the example in a trusted, isolated test project with the relevant package installed. Use `--client sdk` for the MCP TypeScript SDK, `--client vercel` for the Vercel AI SDK, or `--client args` and `--client message` for the two LangChain modes. The command uses the same fixed local server. [Read the result code](https://andriikhanin.github.io/mcp-review-desk/lab.html#check) without sharing any replies. The code only describes the client mode and the six observations. Completing this example does not approve any release.

The lab records local SDK and CLI behavior. A LangChain invocation with plain arguments exposed only text in our setup. ToolMessage also exposed the structured artifact. Each path used the same Enterprise checks. No hosted products or language models were evaluated.

[What if every path agrees on the wrong price?](https://andriikhanin.github.io/mcp-review-desk/lab.html#shared) In a separate 120-read experiment, we changed both representations for two of four stores. All six client paths agreed, but 12 of 24 answers failed the independent catalog check. After the fix all 24 answers matched. Requiring structured data left four results unverified on the text-only path.

[Prepare a review brief](https://andriikhanin.github.io/mcp-review-desk/scope.html) for your team, your client or a joint example. Choose from seven workflows and two one-time services. Download the scope, print it or open a draft email. The hourly cost you enter for the break-even calculation stays in your browser.

## Keep one check in your own pipeline

[Start in the browser](https://andriikhanin.github.io/mcp-review-desk/check.html) or save [the offline tool](docs/One-Check.html). Try the fictional support ticket first. Then compare a field in two sanitized MCP tool results. The check runs on your device. Save the [free runner](docs/one-check.js) and the generated rule in your private job.

```sh
node one-check.js --example update
node one-check.js --example fixed
node one-check.js one-rule.json reply.json
```

With Node.js 22 or later, expect exit 1 for the example update and 0 after the fix. Exit 2 means the input could not be evaluated. Rule files contain an expected value and path. Keep them private. Only the verdict and a short reason appear in the runner output. This checks a single field and channel. It makes no MCP calls or release decisions. See [the field check guide](ONE-CHECK.md) for precise limits.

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
