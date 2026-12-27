# Operational issues and support · 0.6.3.7

Use Save Internal Note for staff-only information. Use Resolve Issue for an authorized outcome that the family can see. Escalate cases outside your responsibility. Financial claims stay open for TDC confirmation, including school recommendations to decline.
## One report, one reference

Each request has a category, student, optional related order, exact submitted text, reference and status. A meal or refund request needs an order. The photo field accepts one JPEG or PNG up to 1 MB and saves a compressed preview. The family sees its report and status updates. Staff can record internal notes. There is no conversation composer. A routine acknowledgement clears a kitchen update without resolving a meal complaint.

| Visible status | Meaning |
| --- | --- |
| Needs Review | A new report awaits the assigned team. |
| Under Review | Staff have started checking it. Notes keep the case open. |
| Escalated | The receiving team owns the next decision. The sender can follow the result. |
| Resolved | The outcome has been recorded. Completed handovers and refunds cannot be repeated through that case. |

Joint mode routes missing, incorrect, damaged and pickup or delivery reports to Kitchen Staff. The manager can take over a kitchen review. Food quality and refund requests go to the manager. Wallet or card, account access, technical and other enquiries go to TDC. Existing School-led and TDC-managed policies override the initial owner.

Meal reports with orders remain visible to kitchen staff. Refund, technical and other reports linked to an order can involve the kitchen by explicit request. Only share operational instructions. The non-meal assistance view omits the original report and attachment. Assistance does not transfer ownership. School verification and TDC refund recording remain separate. Existing escalations and resolved cases retain their state. Confirm routing and responsibilities with the school before backend implementation.

The demo clock uses Dubai time. Older timestamps remain intact. Legacy messages are retained in local data. The original submission and staff history remain accessible according to role. No one can add chat replies. The demo has no automated deadline or overdue status.

## Source checks and decisions to revisit

- The original canteenaddmanager.php, canteen_managementregistration.php and schoolcanteenaddmanager.php screens informed the role choices, contact fields and assignment context. The demo assigns school, canteen and ID automatically. Canteen managers can invite both roles and manage kitchen accounts. They can simulate activation of their own manager invitations. The school controls changes to active manager accounts. Old pending school requests remain reviewable. Self-deactivation is blocked.
- RFP sections 6.2 and 7 describe configurable staff authority. These are demo defaults. Configure the actual permission policy in a future school management phase. The existing school user form is separate and uses the school's creation flow. Resolve how to handle genuine identical names before onboarding schools.
- RFP section 12 describes lightweight enquiries and notifications. Following the operational review, follow-up dates and overdue indicators are deferred. Revisit follow-up dates before backend development. The approved workflow preserves the original submission and private notes. Real notification delivery, attachment retention, consent and access rules still need decisions.
- The existing browser data model uses one financial case per paid order. A second open submission for the same child and order is blocked. Review repeat complaints, split outcomes and the final refund authority before production.
