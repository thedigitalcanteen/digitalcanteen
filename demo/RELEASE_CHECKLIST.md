# The Digital Canteen 0.6.4.1

School Manager Build 1. Use fictional information only. This browser demo simulates staff accounts, payment, notifications and history. The previous public version is preserved on backup/demo-0.6.3.7-before-641.

- Overview combines meal sales excluding service fees, orders, fulfilled meals, open issues, break progress and the service schedule. Select a summary for details.
- Orders offers current, upcoming and history views. Search and filter by day, break, class, status, source and payment. Inspect the order, print details, report a meal issue where eligible or review an existing issue.
- Staff can add an order from School Manager Orders, Canteen Manager Orders and both kitchen views. Choose an open break, verify the student and confirm payment separately. Stock, blocked meals and combined spending limits apply.
- School Managers can review a selection for cancellation. Canteen Managers can cancel individual eligible orders. Bulk access is off by default for this role. Kitchen staff can report issues. Family cancellations retain the existing cutoff.
- Holds release once. Captured payments remain pending for TDC review. Cash is flagged for manual reconciliation. Cancelling stops preparation independently of the issue record.
- Includes the private 0.6.3.7.1 improvements to selective preparation and classroom dispatch, partial dispatch reasons, reports and staff issue review.

## Earlier releases

# The Digital Canteen 0.6.3.7

Use fictional records in one browser profile. The rollback branch is `backup/demo-0.6.3.6-before-637`. The demo uses local storage. Payments, role checks and notifications are simulations.

## Release checks

- KD01–KD12 • Classroom Delivery. In Kitchen Staff and manager Kitchen Operations select individual classrooms or all eligible groups. Review ready, preparing and queued quantities. Try fully ready classrooms first, then ready packages from mixed classrooms. Verify warnings, excluded orders, employee and batch labels. Send the remaining meals later. Confirm each bag separately, record a returned package and verify a repeated dispatch cannot resend it.
- ST01–ST08 • Canteen Manager Overview. Open Manage Availability and filter by break and availability. View one meal, compare allocation with orders and remaining portions. Check invalid reductions, save a change, stop new orders and check the family menu. Existing orders must survive. Test resume and the Stock Management shortcut with unsaved changes.
- RP01–RP15 • Reports. Check the five counts against the chosen date range, class and break. Expand the classroom list. Search and sort Meal Demand, open meal details and compare the five leading meals. Historical issue records remain in Overview CSV and print. Use Requests to work on issues.
- PC01–PC08 • Family portals. Choose a day in Order Calendar. Check View Order and Cancel Order. Compare the cutoff, student, break, fees and payment method. Keep the order first, then confirm cancellation. Check wallet availability or card release. Repeat with Cancel Day, including a locked break. Cancelling a reservation releases its hold.
- IR01–IR13 • Issues. Check that a saved staff note remains private, escalating changes responsibility, and Resolve Issue requires an appropriate outcome and confirmation. Verify the original report, photo, employee history and family update. Refer safety concerns. Keep financial claims open for TDC confirmation. Order status and financial outcome are separate.

## UI refinement standard 1.8

Keep the selected day after a calendar action. Show consequences before a destructive action and keep the safe option focused. Use a modal for quick review with a separate shortcut to the full workspace. Show which records a bulk operation will skip. Retain accessible history when simplifying the page. Verify hover, focus, scrolling, labels, contrast and overflow on mobile, tablet and desktop.

## Future work

School Manager redesign, delegated cancellation, staff-created orders and live payments remain separate work. Validate role checks on the server before production. Keyword screening can miss safety concerns and requires staff judgement.

# The Digital Canteen 0.6.3.6

This release includes the 0.6.3.5 review build. The rollback point is backup/demo-0.6.3.4-before-0.6.3.6. Use fictional data in one browser profile. Existing demo records are retained.

## Main changes

1. **Canteen Manager → Reports.** Choose the period, class and break. Compare Overview, Meal Demand and Operational Issues. Download CSV or print the selected report. Use a reversed date range to check the guard.
2. **Parent or Student → Help & Support.** Submit an incorrect meal report for an order. Kitchen Staff can start review, record a handover or refer it to the Canteen Manager. Filter by issue type, status and class. Compare the same reference across roles.
3. **Food quality.** Use another order. The manager owns the review. Kitchen can see the report. Start review as manager and request kitchen assistance with a clear instruction. Save the kitchen update and verify that staff notes stay out of the family view.
4. **Settings.** Try changing manager report paper, then enter Kitchen Operations. The manager identity stays the same. Kitchen prep and label paper remain independent. Check My Account, badge controls and sign out.

## Smaller changes

The issue list identifies the responsible team. Operational notifications remain separate from requests. Manager and kitchen preferences show school details without editing policy. Reports keep full exports when the on-screen preview is shortened.

## Included from the previous review

The Staff directory, invitation and duplicate checks, wallet activity, linked meal cases and supporting controls are included. Invitations, email, account identity, payments and refunds remain simulated. Use no real school records or payment information.



# The Digital Canteen · Release checks

## 5.7.1 layout checks

Check Parent and Student pages at 390, 820 and 1440 px. Only main should offset for the sidebar. Check both meal editors and Schedule Your Order. All dashboard logos should be at most 100 px tall on desktop. Confirm a non-empty cart shows a red count and an empty cart has no badge.

## 0.5.7 review

Test both roles at phone and desktop widths. Check the shared menu in Order Here and Schedule Your Order. Show 8 meals on phones and 12 on wider screens. View all reveals every remaining match. Search beyond the first batch. Check Back to top on long mobile lists and View Order followed by Back to menu. Verify the compact phone summary and desktop weekly heading. Quick Add and Export List remain available with smaller phone buttons pending feedback. Scroll Wallet and History and open the sticky cart. Check child, date and break. Order Here uses its own cart. Scheduling hides the quick cart and preserves its contents. Check that dashboard navigation shows the current layout on first paint.

## Responsive family portals

Open Parents or Students → Order Here. Use the same browser tab to test rotation or split-screen. Below 760 CSS pixels the cart opens from the bottom bar. From 760 through 1199 pixels, a fine pointer with hover gets an icon sidebar, and touch-first windows use bottom navigation. At 1200 pixels the full sidebar returns. A browser can report different input capabilities when using an external mouse.

Quick order carts follow the selected child, day and break in this browser profile. A resize preserves the active selection. Choose Upcoming Meals to open the schedule, or Save for later to add items to the weekly plan. Use the role selector's clock to test cut-offs.

Top-Up at the top of Order Here opens quick funding. Wallet opens Card Management and Top-Up. Only fictional cards are shown. Changes to sample cards are visual and temporary. Both roles can use simulated card or wallet checkout. Students still follow the ordering, spending and top-up controls. Real payments and cross-device synchronization are outside this demo.

The phone and tablet views share quick.js and quick.css with desktop. family.js and family.css adapt navigation and the existing family pages. The original schedule, history and settings controls are retained.

## Prior v0.5.2 checks (historical)

- [x] Dashboard routes. Opened School Manager and TDC Super Admin separately from demo.html in Chrome. Verified their URLs and visible dashboard headings.
- [x] Icons. Checked sidebar icon counts on the six dashboard pages and the Preparation List icon in Kitchen. All 77 pages with a sidebar load the shared script.
- [x] Hover timing. Compared the original dashboard source and applied its 300 ms transitions to shared controls. Included reduced-motion styles. Preparation List gains a border, lift and shadow on hover.
- [x] Mobile navigation. Checked the expanded menus and loaded logo dimensions in tablet-sized browser frames on six dashboard pages. The logo links to demo.html.
- [x] Child switching. Changed Sophie to Marcus on the parent dashboard. Checked the active card and cart name without page navigation. Changed children in Calendar and verified the child heading updated in place.
- [x] Cart positioning. Checked both dashboards and both scheduled meal menus at a desktop width of 1440 px. The cart remained 18 px from the top at scroll offsets 400, 600 and 800 px. On narrow screens the cart scrolls with the page.
- [x] Weekly plan. Checked the expanded selected day, collapsed controls, count, total, status and direct Add Meals link.
- [x] Calendar. Compared the original responsive rules and monthly layout. Checked calendar grid and three-meal dialog dimensions in Chrome at 390 × 844, 844 × 390, 820 × 1180, 1180 × 820 and 1440 × 900. Selected an empty Tuesday, added one item, saved it and verified the same AED 8.99 meal in Calendar and Weekly Plan.
- [x] Regression suite. All five groups in test.cjs passed, including inventory, payment simulation, batch preparation, order changes and collection.

## Further validation

- [ ] Try the interface on physical phones and iPads, especially Safari, long carts, rotation and touch scrolling.
- [ ] Review hover feel and large text with users. Only representative pages were checked interactively.
- [ ] Walk through the calendar's edit, cancellation and payment paths with a fresh family. Their underlying operations have automated tests. Each dialog variation still needs hands-on review.

The browser walkthrough used a development copy. The packaged release has a new storage key for isolation and a singular item label correction. No pilot data or live payments are involved.

## v0.6.3.3 and later
- Verify focus, keyboard traversal, open dropdown and calendar states, disabled and error states, conditional upload actions and failed saves.
- Check counts and scope by break. Preserve committed orders, explicit zeroes and daily overrides. Test a filtered list with unsaved changes.
- Check at phone, portrait tablet, landscape tablet, short laptop and wide desktop dimensions. Verify sticky actions and return navigation.
- Obtain review approval before publication.

## 0.6.3.4
Use START_HERE.md for the interaction checks and known test limits. Verify the release title, Orders stages and kitchen alert popup after deployment.
