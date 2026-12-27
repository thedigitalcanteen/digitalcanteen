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

