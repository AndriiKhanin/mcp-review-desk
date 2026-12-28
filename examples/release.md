# One release, two regressions

[Back to MCP Review Desk](../README.md)

A controlled HTTPS fixture provided three synthetic cases. The policy required the latest functional check to pass. The same candidate already had an independent review decision. The second run simulated a changed grant and a changed response.

| Case | Expected | First run | Second run |
| --- | --- | --- | --- |
| `sample_sum` | The structured result contains `total = 15` | Returned 15 | The expected field was absent |
| `sample_label` | The approved reader can retrieve a label | Read succeeded | Access system returned DENY. Call skipped |
| `sample_notes` | Reader must be denied | DENY confirmed | DENY confirmed. No call |
| **Calls actually sent** | | **2** | **1** |
| **Functional cases passed** | | **3 of 3** | **1 of 3** |
| **CI gate** | | **Open** | **Held** |

## Hand-off to the team

1. **API owner** — Check the field name and response contract. Restore the agreed field or review the contract change with consumers.
2. **Data owner** — Decide whether the grant change was intentional. Update the approved expectation only after agreement. No denied operation needs to be attempted.
3. **Release reviewer** — Collect fresh evidence for the intended build, rerun the agreed cases and check the gate again.

An unavailable policy decision stays unverified. Missing access evidence cannot establish a denial. Results describe this isolated fixture and the specified examples only.

[Ask about a release review from €190](mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20pilot)
