# Keep a field check in your project

An example support request was marked urgent. A change to a connector returned the same ticket with normal priority. Both replies had a valid string in the priority field. A type check alone passed.

Use [the interactive check](https://andriikhanin.github.io/mcp-review-desk/check.html) or save [the standalone HTML](docs/One-Check.html) and open it locally. The HTML includes the checker and runner. The offline tool works with networking disabled. Links to the website and email are optional.

## Start with the fictional ticket

1. Select **Update** and **Structured data**. The chosen field is `ticket.priority`. Compare the original `urgent` with `normal`.
2. Download the runner, rule and example reply to the same private directory. Use Node.js 22 or later. This runner has no package dependencies.
3. Run `node one-check.js one-rule.json reply.json`. The update should return exit code 1 with the reason `CHANGED`.
4. Choose **Retest after the fix** in the browser. Save this reply as `fixed.json`. Keep the original rule. Run `node one-check.js one-rule.json fixed.json`. Expect exit code 0.
5. The **Text only** example has no structured data. It returns 2 for the structured rule. If the integration expects JSON in text instead, select that channel and save a separate rule.

## Try the queue from the recorded review

Open [ticket SR-102](https://andriikhanin.github.io/mcp-review-desk/check.html#routing), or select **Try routing** in the standalone file. The simplified reply contains one ticket. **Update** returns `Refunds` instead of `Delivery` at `entities[0].observations[0]`. Choose **Fixed** to confirm the correction and **Text only** to see how a missing channel is handled.

One field cannot establish the ticket identity or detect a second incorrect assignment. The [full review](https://andriikhanin.github.io/mcp-review-desk/routing.html) uses an approved list of six IDs, two read operations per ticket and three separate runs. Watch the recording or review the files from the same run.

## Check your own result

Choose two authorized, sanitized results for the same operation, input, identity and stable fixture. Do not paste credentials, real customer records or logs. Select **Your replies**, paste the approved original and the new result, then choose the field that matters. Include the MCP tool result object, without the JSON-RPC envelope.

```json
{
  "content": [],
  "structuredContent": {
    "ticket": {"ref": "T-742", "priority": "urgent", "open": true}
  }
}
```

The saved rule for priority contains the exact path and expected value. Check both before saving the rule to a private job.

```json
{
  "format": "mcp-one-check/1",
  "source": "structured",
  "path": ["ticket", "priority"],
  "expected": "urgent"
}
```

A path can contain object names and numeric array indexes. Use a fixed order for arrays. The first 150 eligible fields appear for selection. Each check follows up to eight path steps. Eligible values are strings up to 256 characters, booleans and safe integers. Both files require UTF-8. Each input must fit in 128 KiB, 16 nested levels and 10,000 values. Use integers for prices in cents. Duplicate object keys, decimals, exponents and unsafe integers are rejected throughout each parsed input. The text channel requires one text block containing a JSON object.

## Rerun in your build

Keep a reviewed copy of `one-check.js` and your rule with the private project. Use a trusted capture step to produce a fresh result for the correct build. The checker reads one file or one JSON result on standard input. It never makes a server call.

```sh
node one-check.js one-rule.json reply.json
```

| Exit | Meaning | Next action |
| --- | --- | --- |
| 0 | This exact field matched | Continue the rest of the checks |
| 1 | Missing field, different type or changed value | Review the field mapping and fixture |
| 2 | Bad rule, incomplete or unsupported input, unreadable file or absent channel | Get a complete result and rerun |

The runner outputs a status and a reason. It omits the path and both values. It cannot verify freshness, identity, authorization, other records or the origin of the response. A success never authorizes release. Treat an absent, cancelled or incomplete job as unverified. Keep captures and rules out of public build artifacts.

## When to ask for a handover

Use the free check in-house for a stable, known field. For a changing list, compare records by key. For releases that affect more than one tool, client or role, agree on the business outcome and who can approve it.

To reuse the rule with Enterprise 2.0 RC5, open **Response tests → Import One Check**. Select up to 16 different rule files for a single tool. Supply two complete synthetic results locally, review the tool name and compare the change. The rule keeps its original representation and array positions. Your team can take the checks into its own CI. Keep rule files in your environment. Do not send them by email.

An optional [one-time setup for €590 total](https://andriikhanin.github.io/mcp-review-desk/scope.html#ci) covers one agreed workflow, one CI pipeline, reusable tests, an explained failure and retest, and a 30-day Enterprise evaluation. Start with up to two read-only examples and an available policy decision on synthetic data. A [€190 review](https://andriikhanin.github.io/mcp-review-desk/scope.html) is available separately. No automatic renewal.

## Reproduce the offline copy

From the repository root, run `node --test test/one-check.test.mjs`, then `node tools/build-check.mjs --check`. To regenerate the single-file edition from the public CSS and scripts, run `node tools/build-check.mjs`.
