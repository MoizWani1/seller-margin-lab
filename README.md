# Seller Margin Lab

A privacy-first unit-economics worksheet for independent marketplace sellers. A listed price is not the money you keep. Commission, refunded orders, packaging, delivery and overhead all affect the economics of each dispatched order. This tool makes these assumptions visible rather than assuming any one marketplace's current fee rate.

## Run
Open a hosted static page (e.g. GitHub Pages), or serve the directory locally:

```sh
python3 -m http.server 8000
# http://localhost:8000
npm test
```

No install, build, API, accounts or external assets. The example inputs are illustrative, not any particular marketplace's actual prices/fees.

## What works
- Real-time expected contribution, net profit per dispatched order and monthly net, break-even quantity, price floor and target margin.
- Compare saved scenarios; load/remove independently; download a CSV of input assumptions and results.
- All calculations are client-side; scenarios are stored in localStorage on this origin. No analytics, uploads, tracking or server-side data.
- Numeric bounds, impossible-target handling, responsive mobile layout and keyboard-operable controls.

## Model
Let R = amount refunded as a proportion of dispatched orders (each returned order receives a full refund), C = commission rate on retained revenue, H = monthly fixed costs, Q = expected number of dispatched orders, and K = recovery fraction of the returned product cost.

- Expected retained revenue = price × (1 − R)
- Expected consumed cost = product cost × (1 − RK)
- Fulfillment = packaging + outbound shipping + fixed transaction fee + R × return shipping
- Contribution = retained revenue − commission on retained revenue − consumed cost − fulfillment
- Net = contribution − H/Q; month profit = contribution × Q − H
- Break-even quantity = ceil(H/contribution) if contribution positive (zero if no overhead and nonnegative contribution)
- Break-even price = (consumed cost + fulfillment + H/Q) / [(1 − R)(1 − C)]
- Target price divides the same numerator by (1−R)(1−C−target margin). No achievable finite positive price if denominator is nonpositive.
- Profit margin uses retained (not listed) revenue.

The [U.S. Small Business Administration's break-even calculator](https://www.sba.gov/counseling/plan-your-business/break-even-point-calculator/) explains the standard fixed-cost/contribution relationship used here. This tool extends it with return-weighted scenarios. The model assumes returned stock is re-usable to the specified proportion, no partial returns, fixed order fees not refunded, and one product per dispatched order. Use your actual costs and commission policies. It is not tax, accounting, or legal advice.

## Tests
Node's built-in test runner checks expected-cost calculation, exact price target, infeasible scenarios and invalid inputs. The page uses standard HTML5 controls and JavaScript modules.

## Live application

[Open the web app](https://moizwani1.github.io/seller-margin-lab/).

## Interface preview

![Desktop application preview](screenshots/desktop.png)

## Interface credits

The updated finance-terminal interface uses two scoped and adapted MIT-licensed Uiverse.io button components. See [Third-party notices](THIRD_PARTY_NOTICES.md) for exact element and upstream source links, author copyright and license.
