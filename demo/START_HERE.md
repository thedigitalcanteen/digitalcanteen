# TDC 0.6.3.4 · Release review

Extract the entire ZIP. In the extracted folder containing this guide and the demo folder, start a local web server. On Windows, open Terminal in that folder and run the following command with Python 3 installed.

    py -m http.server 8033 --bind 127.0.0.1

On macOS or Linux use python3 in place of py. Visit http://127.0.0.1:8033/demo/demo.html in a browser. Press Ctrl+C in the terminal to stop. Opening individual HTML files directly can prevent the portals from sharing demo records.

Use a fresh browser profile or an unused port. Keep the same address and browser profile while testing different roles. The data stays local to this browser. Use fictional records and test images only. Some original fonts, icons and assets require internet access.

## 0.6.3.4 review checklist

### Major changes

- [ ] Orders → In progress. Try In queue, Preparing and Ready, then an empty search and Reset. Watch the filter row as counts change.
- [ ] Stock. Step between dates. Compare Remaining with Status, edit a quantity and verify Save and Reset.
- [ ] Children. Switch children through Order Meal, View Schedule, View Orders and the blacklist. Open Support from the main navigation and confirm both names remain available.
- [ ] Kitchen. Open Alerts from both staff and manager views on a phone. Scroll to the last alert, then close. Open Preparation List and try selecting one classroom and all classrooms.

### Smaller refinements

- [ ] Overview. Check for gentle hover on passive statistics. The next school day's breaks stay on Overview. Use Review Preparation for details. Check that View All appears only above three issues.
- [ ] Check the settings icon, compact panels, guidance notes, long dropdown labels, focus outlines and the support request button below results.

### Verification

Passed in local Chromium across the targeted flows. The alert and classroom checks ran at widths from 320 to 1280 pixels. All six portal home screens were checked at 390, 820 and 1280. Support, admin and meal editor file selection and removal passed with existing controls. Eight business logic test groups passed. Visual review of every legacy page and physical device testing remain incomplete.

## Included 0.6.3.3 changes

- [ ] **Canteen Manager → Stock → Standard Quantities.** Set the first meal to 40 for Break 1 and 25 for Break 2. Save. Check a future eligible day without a previous adjustment. Today should be unchanged.
- [ ] **Daily Availability.** Change that future day's Break 1 quantity to 45. Save, then change the standard to 42. The adjusted day should still show 45. A different unadjusted day should show 42. Test a quantity below Ordered. Saving should be blocked. Copy Day / Week and per-row Configure are retired.
- [ ] **Menu.** Try the list and grid. Select a picture or name to see details. Use Edit Meal for price changes. Test Suspend and Reactivate. Shrink the window until only the list fits, then widen it to check preference recovery.
- [ ] **Add New Meal.** Check the three steps, empty category, invalid image, replace/remove, allergens, nutrition, weekdays and a limited date range. Save. Set quantities separately. Check a matching student and parent menu. Try editing an existing meal from any section.
- [ ] **Orders.** Try Needs review, Completed, class, break and search. Page forward, inspect an order and its activity. Try Today, Upcoming and History. On narrow screens use Back to return to the list.
- [ ] **Overview.** Compare Today’s orders with the five status groups for each break. Missing meals count as unfulfilled. A reported issue may also appear on a completed order, so Needs review is a separate filter. Statistic cards should not open anything.

## Minor and shared refinements

- [ ] Check shorter schedule labels, compact status indicators, icons, meal placeholders and the two visible meal actions.
- [ ] Check stock totals, warning levels, unsaved-change feedback, and reset. Remaining is what can still be ordered through TDC.
- [ ] Try input focus, dropdown selection, Escape and keyboard navigation in all six portals. Check the Kitchen alerts popup and Help & Support photo attachment. Browser-managed suggestions and fallback pickers can differ by browser.
- [ ] Try short laptop screens, tablet rotation and a phone. Check sticky headers, save buttons, keyboard visibility, long names and scroll boundaries.

## Test coverage and limits

Local Chromium checks covered all six dashboard landing pages at 390, 820 and 1280 CSS pixels. Targeted Manager checks covered widths from 320 to 1440, order status reconciliation, filters, paging, both layout modes, image handling, food validation, daily overrides and commitment protection. Family menu data, Kitchen alerts and support attachments were checked separately. Run node test.cjs inside demo to repeat the business logic checks.

Real phones, Safari, Firefox, external integrations and every individual legacy page were not exhaustively tested. Backend permissions, live inventory, billing and provider verification remain outside this browser demo.
