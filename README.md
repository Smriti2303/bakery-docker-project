# Bakery order operations

[**Launch interactive workbench**](https://smriti2303.github.io/smriti-portfolio/demos/lab/?project=bakery) · [Original code](https://github.com/Smriti2303/bakery-docker-project/tree/main) · [Portfolio](https://smriti2303.github.io/smriti-portfolio/)

## What it does

Queue and process stock-constrained sample orders, reject insufficient inventory and export ledger.

**Scope:** No live Node/SQL worker or actual order.

## Engineering review: stock invariants

- Queue a sample order within available stock, process it, and confirm that inventory decreases and the ledger records fulfillment.
- Attempt an order larger than available stock. It should be rejected without consuming inventory.
- Compare the exported ledger with the visible queue and stock totals. Run `node --test workbench/test.cjs` to examine the browser-workbench logic.

This separates a repeatable stock-control demonstration from the original Node/SQL/Docker infrastructure. Concurrent-worker behavior and live database transactions are not established by the browser simulation.

## Visual preview

[![Actual tested application interface](https://raw.githubusercontent.com/Smriti2303/smriti-portfolio/main/demos/lab/screenshots/bakery.jpg)](https://smriti2303.github.io/smriti-portfolio/demos/lab/?project=bakery)

Screenshot captured by the portfolio browser test workflow. Select it to launch the workbench.

## Run locally

No installation is needed for the browser workbench. From the repository root, run:

```bash
python -m http.server 8080
```

Open `http://localhost:8080/workbench/`. Reset sample restores the original fixtures. Toggle Theme to switch light/dark appearance. CSV exports neutralize spreadsheet formula prefixes.

```bash
node --test workbench/test.cjs
```

The tests cover shared data-processing functions. Responsive, interactive checks run in the [portfolio repository](https://github.com/Smriti2303/smriti-portfolio/actions).



## Interactive acceptance walkthrough

[Open the live workbench](https://smriti2303.github.io/smriti-portfolio/demos/lab/?project=bakery) · [Run the portfolio's live QA checks](https://smriti2303.github.io/smriti-portfolio/qa/index.html)

Process inventory orders, reject orders exceeding stock, and see low-stock warnings and rejected-order counts.

The browser workbench uses synthetic data and simulates the listed workflows; it does not connect to production services or perform real transactions. Run `node --test workbench/test.cjs` to verify the shared local data-processing engine.
