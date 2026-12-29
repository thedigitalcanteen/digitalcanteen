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



# The Digital Canteen 0.6.3.4

This package includes the 0.6.1 kitchen changes. The source baseline is 0.6.0.4, Git commit f2240d2da2b3c7cb64e72658f26713cf5727c109. The GitHub backup branch is backup/demo-0.6.0.4-before-0.6.1.

## Review the demo

Extract the folder, serve it over HTTP and open demo.html. For example, in the extracted directory run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/demo.html. Keep the same browser profile and origin when switching roles. Use fictional records only. The demo uses browser storage. The reset action clears local demo data.

1. In Kitchen, check Current Orders, Overview and Upcoming Orders. Open Preparation List. Switching views and closing the pop-up keeps you on the same page.
2. In Parents, open My Children. Use the child-specific links to order, review history or access support. Grade is derived from the class when no separate grade is provided. Available balance excludes held wallet funds. Weekly spending totals paid orders by service date less refunds.
3. In parent Settings, choose Blocked foods, expand a child, select items and save. Check both the parent and student menus. The controls apply to new orders and changes. Existing orders are flagged for manual review and remain in effect until edited or cancelled. Review existing orders before service. Item blocking is independent of allergen verification.
4. On phones and touch tablets, open Account from the last navigation tab. Try the support shortcut at the top and the link in Account. On desktop use the sidebar.
5. Open Top Up & Cards, add a demo card, choose the default and test the checkout and wallet flows. Only fictional payment choices are available.
6. Follow SUPPORT.md for the shared ticket and refund walkthrough.

## Family checks

Tested the two account routes and parent-only child profiles in local Chromium. Checked layouts at 320, 390, 820, 1024 and 1366 pixels. Verified that selecting a child's order or history changes the active child and that support receives the child filter. Blocked menu items for one child remained available for the sibling. Tested the student menu, parent menu, reorder, scheduled meal warning, order edits, replacement, wallet and card validation, removal of a block and the absence of parent controls in student Settings.

## Scope

The RFP v1.4 and the approved 0.6.1 and 0.6.2 list guided this update. Separate student login controls, independent child linking and management dashboard redesigns are outside this release. Browser simulations do not validate live payment processing, school authorization, secure student records, real email delivery or physical printers and scanners.

## 0.6.2.1

- Keep the dashboard navigation during support and meal issue reviews. Parents can select any linked child.
- Restore saved card colours and keep the quick cart available on the weekly schedule until meal selection begins.
- Align kitchen settings with the overview and retain print preferences.
- Ignore the old independent ordering flag in demo ordering. Inactive accounts and food restrictions remain in effect.

## Open decisions before backend development

Confirm school control of student ordering under RFP 4.2 and review ownership of support tickets and escalation stages under section 12. Confirm who can cancel orders and approve refunds under section 6.1. Demo controls do not grant production permissions.

## 0.6.2.2

Rollback branch backup/demo-0.6.2.1-before-0.6.2.2 at b6d813f31c8ae7b662e113d8e6d9ed3ce254671b. Changes are confined to the demo.

- Family navigation uses the mobile tint and Inter. Children and Account provide direct food blacklist access.
- Support loads inside the portal and keeps Make New Request below the scrollable results.
- Student top-ups are open for active demo accounts. Wallet summary tiles use the earlier styling.
- Current Orders adapts to screen width. Upcoming Orders shows school dates, scheduled quantities and a shortcut from empty days. Preparation List remains a dialog. Overview retains the original board with compact alerts.
- Demo-only exception to the clock. A verified pickup or class dispatch before cutoff settles just those reservations once. The clock and other reservations stay unchanged.

RFP review before production: confirm student top-up authority and school-specific fulfilment times, settlement timing and exception handling. No production policy is established by these simulations.

## 0.6.2.3

- Parent Order Here restores the per-meal Blacklisted switch and Blacklist / Allow confirmation. Restrictions use the existing child settings.
- Parent and student Top-Up restore the 0.5.7.1 wallet summary, retaining simulated cards.
- Kitchen Overview adds three incident examples once on first visit with seeded reservations. Select All Slots. Missing meal opens Meal issues. Acknowledge the two order changes individually. Demo data only.
- Rollback branch backup/demo-0.6.2.2-before-0.6.2.3.

## 0.6.2.4

- Kitchen Overview replaces Current Orders. Previous links redirect to the corresponding stage. Search students, IDs, classrooms and orders. Exact order or student code plus Enter opens a matching order or a choice of orders for the selected day.
- Demo pickup accepts a nonempty test ID or a staff verification reason. Confirm physical handover separately. Production requires school-approved identity verification and authorization.
- Switch Mode affects today's open orders. Complete dispatched bags before switching. Each classroom and break has its own readiness count, bag label, dispatch and returned-bag confirmation with individual exceptions.
- Preparation reports support multiple classrooms, optional page breaks, print formats and a single label per order. Removed manual comparison snapshots. Meal issues links remain independent of order filters.
- Family checkout offers simulated top-ups without discarding the order. No live payments or production settings.
- Rollback branch backup/demo-0.6.2.3-before-0.6.2.4.

## 0.6.2.5

- Restore light kitchen and checkout colours, original queue hover and stable borders.
- View classroom orders and print bag labels during preparation. Dispatch still requires all orders ready.
- Send reports and labels to browser printing in place. Confirm successful label printing before logging it.
- Upcoming Orders uses the demo school calendar and up to 31 simulated card reservations across four future days, once per demo reset. Existing orders stay intact. Break 1 and Break 2 retain their times.
- Rollback branch backup/demo-0.6.2.4-before-0.6.2.5.

## 0.6.2.6

Kitchen cards share the queue hover transition in both distribution modes. Open View Classroom Orders to check the full class before dispatch, print a bag label or review dispatch when all orders are ready. In the demo, switching to pickup keeps dispatched bags and saved exceptions available on return to Classroom Delivery.

## 0.6.2.7

- Pickup uses the selected break for an exact student ID. With All Breaks, the demo uses the latest service time reached, defaulting to Break 1 before service. Exact order references remain searchable. For duplicate ready orders in one break, use an order reference.
- Staff can confirm handover in one action after verification. Manual alternatives and dummy identity checks remain demo-only.
- Classroom dispatch groups bags by class and break. Labelled returns save immediately and go to review without automatic refunds. Confirming a bag records distribution, not individually verified handover.
- Family checkout retains the payment model. Parent Settings manages each child's blocked items alongside the existing Order Here controls. Reserved funds and saved meals remain accessible.
- History supports date and meal filters, order details, demo receipt printing, eligible cancellations and contextual support. No monthly spending summary.
- Open policy questions include verification alternatives, school break timing, classroom reporting responsibilities and formal invoice issuance.

## 0.6.2.8
- Align wallet details across devices and group Save Settings with change feedback.
- Default billing to the last 30 demo days and support preset or custom ranges.
- Restore monthly order navigation, parent child selection and daily details. Remove the redundant new order prompt.
- Isolate scheduling calendar styles and improve spacing on small screens.
- Keep long kitchen lists scrollable in both distribution modes while preserving mobile tabs.

## 0.6.3
- Bound long Kitchen stages, retain queue pagination and allow existing dispatched bags to be confirmed in pickup mode.
- Manager Overview shows fulfilment by break, filtered stages, actionable exceptions, allocation previews and next-day requirements.
- Manager access to Kitchen carries operator identity, workspace navigation and notification badge preferences. Demo identity and permissions are simulated in the browser.
- The service banner covers the full day. The break selector scopes the operational cards and lower panels. Pickup shows orders needing review unless an outstanding classroom requires confirmation.
- School days use the existing demo calendar. No separate holiday feed or new policy timeout was added.

## 0.6.3.1
- Overview issue and availability previews use explicit modal actions. Preparation shows all next-day quantities with break filters, including empty states. Only deliberate workspace controls switch portals.
- Sticky Manager and Kitchen switches, matched logos and reduced Manager sidebar. Manager Orders supports supervision, recorded activity and contextual review. Existing demo permissions remain simulated. No new financial authority.
- Shared Meal Issues keep role-specific actions within Kitchen. Long operational alert lists start with three prioritized records. Tighter spacing on short displays retains queue pagination.
- Fresh fictional schools include a reported issue, low allocation and future reservations. Existing sessions retain their records. The demo uses a fixed school calendar.

## 0.6.3.2
- Manager Menu includes counts, search, filters, grid/list views, school categories, quick pricing and availability review. Create and edit meals in the manager workspace. Declared food data comes from the provider. The demo does not certify food safety.
- Stock includes break defaults, thresholds, visible drafts, protection for commitments and reviewed copy operations. Explicit values (including zero) override defaults. Only future unallocated school dates inherit defaults. Clearing a default restores the demo baseline. Physical inventory remains outside TDC.
- Kitchen previews up to three alerts. View more and the bell open the same searchable modal.
- Browser-local demo only. No live billing, backend or cross-device synchronization. Rollback by restoring the previous demo folder. Keep a separate copy of browser data before testing rollback.

## 0.6.3.3 · Private review build
- Overview reconciles unfulfilled deliveries and uses informational metrics. Manager Orders includes integrated review, activity, paging and responsive details.
- Menu defaults to list for new preferences. Full editing includes pricing. Add Meal has three validated steps. Narrow screens hide layout controls.
- Daily Availability and Standard Quantities replace the combined stock editor. Existing explicit daily values remain protected. Copy day/week and quick pricing are retired.
- Shared control styling, calendar, upload and interaction improvements. See START_HERE.md for checks and limitations.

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

