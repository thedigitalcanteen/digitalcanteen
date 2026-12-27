# Release checks · 0.6.3.7

Test the difference between a private note, escalation and confirmed resolution. Check that families see the outcome without staff notes. Confirm that a school recommendation to decline a claim still needs TDC review.
Explicit acceptance criteria, source verification, functional testing and visual inspection are equally important.

## Support

Compared the prior shared support renderer, case synchronization, notification filters and the six portals. Tested an incorrect meal from parent submission with exact text and photo through kitchen escalation, manager referral, school verification and a simulated refund. Confirmed the family view excludes staff notes. Checked a missing delivery, blocked handover without confirmation, manager takeover and student account routing. Tested the joint category mapping, policy overrides and food quality assistance without transfer of ownership. Inspected phone and tablet dialogs. UI checks are not production authorization.

# Canteen reports 0.6.3.6

**Acceptance and scope.** Reports support daily, Monday–Sunday weekly, calendar monthly and inclusive custom periods. A date anchors weekly and monthly periods. Filters are local to Reports. Preview rows expand by class or open the complete Meal Demand or Operational Issues report. All downloads use the complete filtered section. Orders include cancellations. Fulfilled preserves original handover after refunds. Cancelled and refunded are independent counts that can overlap. Outstanding counts open active orders, including current service windows. Meal quantities follow existing active order and refunded-line rules. Issues use canteen visibility, standard review states, linked meal date or unlinked submission date. No names, free text or student identifiers in CSV.

**Source review.** Compared the prior service.js reports and preview functions, operations.js settlement logic, support.js cases, the original schoolmanagersalesreport.php and RFP §13. Basic daily/weekly sales remain a separate scope decision. The current release covers operational orders, demand and issues.

**Functional evidence.** Local Playwright Chromium session with the demo clock on 11 Jan 2027. Daily Overview yielded 103 orders, 102 outstanding and 1 cancelled, with 51 and 52 across the breaks and 8 classes. Expanded the class list. Downloaded the actual CSV. Selected Week of 11–17 Jan, 4A, Break 2 and checked Meal Demand in CSV and the print document, including 7 orders and 2 grilled chicken wraps. Monthly showed 1–31 Jan, 20 orders and 13 fulfilled for that class and break. Invalid reversed custom range disabled printing. Valid 11–16 Jan applied to the Operational Issues CSV and print. The dialog started on A4. Saving A5 retained it on the next print and produced A5 print CSS via the shared preview engine. Browser print calls were intercepted for inspection, without physical printing.

**Visual checks.** Reviewed desktop, tablet and narrow phone views plus report dialogs. Corrected narrow-screen date input truncation, compact header widths, and rounded tab actions. No document width overflow in 320, 390, 820 and 1280 checks. The mocked print call initially skipped afterprint. This exposed potential iframe bleed on resize, raised with integration.


# Account, settings and print review · 0.6.3.6

## Source review

The original project’s kitchensettingalert.php contained unrelated family alert and child restriction fields. The 0.6.3.5 manager Preferences screen selected an operator, duplicated the kitchen device paper setting and linked to label print history. The role selector and the clock profile popup both changed session identity. No staff invitation, school permission or print operation required this capability. Kitchen device preferences lived in linked.js and operational audit entries used employee codes.

## Acceptance and checks

- Manager Settings shows personal identity, role, employee ID, assigned school and canteen, a kitchen bell badge preference, report paper defaults and read-only break timing and distribution. It has no shift operator selector, break filter, kitchen label history or duplicated dashboard links.
- Kitchen Settings and manager Workspace Settings share device prep paper, meal labels, custom dimensions and Print history. Each identifies the actual employee. The bell stays accessible when the optional dot is hidden.
- Local Chromium test testsettings636.py passed. The second manager E204 stayed selected in the manager portal, Kitchen Operations and Workspace Settings. Setting reports to Letter left kitchen defaults untouched. Saving kitchen A5 and custom 70 × 40 mm labels persisted on reload, Print history opened, and return to manager retained Letter and the manager's badge choice. The separate E205 kitchen employee could change their own badge and open their profile. Both roles signed out to demo.html and their role key cleared. Invalid stored IDs for both roles showed inactive-account screens.
- Reviewed settings screenshots at 1280, 768 and 360 CSS pixels and removed an unnecessary desktop gap in the manager grid. Checked service.js and linked.js syntax using Node.
- All identities and preferences remain browser-local demo data. A new demo role visit selects the first active, non-pending staff account when no session exists. This is not backend authentication. No physical printer or real device was used.
- Follow-up testprefs636.py passed after the grid adjustment. Reviewed the revised desktop grid and the bottom of the kitchen page at 320px. The kitchen badge control was reachable above navigation at 320, 768 and 1280px.


## Previous build evidence

# Review record · 0.6.3.5

## Acceptance standard

Explicit acceptance criteria, source verification, functional testing and visual inspection are equally important, particularly given the regressions we encountered in previous TDC releases.

The baseline was the 0.6.3.4 static demo. Review compared the original staff forms, the RFP and the current service, support, linked dashboard and order logic. The scripts in checks use local Chromium and isolated fictional data.

| Area | Acceptance check | Outcome |
| --- | --- | --- |
| Staff | Invite both roles, photo, generated ID, duplicate name and email, pending and inactive safeguards, legacy requests, school action and activity | Passed targeted browser scenarios |
| Family | The selected child drives billing and wallet activity. Available and reserved balances stay distinct. | Passed child switch and modal layout checks. A wallet example showed AED 155.00 less AED 6.49 held giving AED 148.51 available. |
| Support | Parent submits multiple lines and a photo. Kitchen and manager review the same reference. Staff notes stay out of family details. | Passed. Fixed a form cleanup error after image processing and repeated the flow. |
| Decisions | School verifies, TDC records a refund and the family sees the result. A separate student request receives a resolution. | Passed in the same browser profile |
| Distribution | Require explicit handover, preserve pickup and classroom outcomes, block premature or duplicate original collection | Passed with seeded orders and test fixtures |
| Navigation | Overview opens issue details. Operational Activity stays separate. Class selection updates kitchen lists in both modes. | Passed targeted scenarios |
| Responsive checks | Compare phone, tablet and laptop layouts. Check that header controls fit and review dialogs scroll. | Checked sizes from 320 to 1440 CSS pixels on selected pages. Inspected screenshots of staff, wallet, issue lists, photo evidence and review dialogs. |
| Regression | Menu edit, stock save, file selection and removal, and home screens for all six roles | Passed local Chromium smoke checks. All eight existing test.cjs groups passed. |

These checks cover selected paths. They do not establish compatibility on physical phones, iPad Safari, every legacy form, hardware scanners, printers or live email and payment systems. External resources were blocked in the browser tests. Some pre-existing remote icons and fonts may render differently online. Storage and permission checks require independent server-side enforcement before any real pilot.
