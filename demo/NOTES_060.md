# The Digital Canteen 0.6.0 • operational demo

This preview builds on Git commit a1a1e943c6312cd5f1e3a7befb286cd575309496 (0.5.7.3). The backup branch is backup/demo-0.5.7.3-before-0.6.0. No separate 0.5.7.4 revision was found.

## Run a walkthrough

Serve this directory over HTTP. For a local review, run `python -m http.server 8060 --bind 127.0.0.1` here and open [the dashboard selector](http://127.0.0.1:8060/demo.html). Keep the same browser profile, host and port for all roles. Use fictional data only. A private window gives you fresh orders without erasing another demonstration.

1. Open **Kitchen Staff**. Select Break 1 and a class. Start the matching orders, open Preparing and mark that group ready. Select the staff code to switch dashboards.
2. Open **Demo time & reset** on the dashboard selector. Advance to 09:00 for the first cut-off and 09:45 for pickup. For Break 2 use 11:30 and 12:15. Early preparation is possible. Each reservation settles at its cut-off.
3. In **Ready**, find the order by order number or student ID. Open Order details for the demo ID. Verify the student ID and confirm the handover. A lookup alone does not complete an order.
4. For a separate classroom test, open **School Manager → School settings** before handing out any orders. Select classroom delivery. Prepare a class and dispatch it after the cut-off. Under Pending confirmation, mark one meal missing, save, then reopen it after service starts. Confirm the remainder. Class dispatch includes the entire ready class for that break, even when a search hides some orders.
5. Open **Canteen Manager → Requests**. Record a replacement or send a case for review. A paid cancellation stops fulfilment. School Manager verifies the issue under Order History. TDC Super Admin can then simulate a refund. Unpaid cancellations release the reservation. Check billing and order history afterwards.
6. Use **Prep list** for totals by food, class or individual order. Save a comparison to check changes. Export CSV or preview A4, A5, Letter or thermal reports. Use **Meal labels** for per-order stickers, paper rolls or multiple boxes. Match the printer media, use actual size and disable browser headers. Confirm successful prints to update history. The barcodes encode order numbers. A keyboard-style scanner can enter codes in Scan / ID.
7. In **Canteen Manager**, add a meal, assign a price, days and breaks, then allocate stock. Verify the result in the parent or student menu. Test a suspension, a low-stock alert and a day or week copy. A new meal starts with zero stock. Existing orders retain their original price and name.
8. Add kitchen staff, change the operator and review the activity log. Request another manager and approve or decline from the school dashboard.

## Implementation and boundaries

- The kitchen and canteen HTML entry points share service.js and service.css. Navigation uses the bottom bar below 1,000 CSS pixels and a side rail at wider sizes. The same rules apply across all views.
- school.js supplies demo data and the clock. operations.js handles order changes and inventory checks. linked.js connects school approvals, family orders and refund decisions. family.js presents menu metadata. Run `node test.cjs` to check order rules.
- This static prototype stores changes in browser storage. Roles, money, approvals and notifications are simulated. There is no live payment, identity verification service, email delivery, printer driver or shared database. Test physical scanners, printers and tablet browsers before a school trial.
- Keep the Git backup for code recovery. Browser data is separate and cannot be restored from Git. To compare builds safely, use separate local ports. To roll back a future deployment, restore only the demo directory from the backup in a new reviewed commit. Preserve unrelated site changes.
