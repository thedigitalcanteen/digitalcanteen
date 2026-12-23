# The Digital Canteen 0.6.2.2 • Demo

Run a local web server in the extracted folder with `python -m http.server 8000 --bind 127.0.0.1`. Open http://127.0.0.1:8000/demo.html and switch roles in the same browser profile. Reset from Demo time & reset to clear orders and tickets. Use fictional data only.

## Support walkthrough

1. Under Students, choose Help & Support and New request. Select Missing meal and an order. Keep the reference.
2. Open Parents in the same browser. My requests shows the shared thread for that child.
3. Under Kitchen Staff, open Meal issues and start a review and either resolve the issue or send a private note to the canteen manager queue. Contact fields and attached photos are excluded from this view.
4. Under Canteen Manager, open Support centre. Add an internal note, send a public reply, or assign to School for review. Use Requests for replacement outcomes.
5. Under School Manager, open Support centre to verify or decline eligible claims. In Support settings, change student submission, routing and follow-up defaults.
6. Under Super Admin, review escalations or record a simulated refund after school verification. Resolved cases remain in the Resolved and All filters.

## Implementation notes

support.html is the shared full-page support centre. support.js loads through school.js on each dashboard. support.css styles the page and support-nav.css styles navigation shortcuts. Routing and visibility use route, visible, owns, allowed and responsible. The refresh function reconciles legacy order issues, classroom exceptions and refund decisions. operations.js controls order state and refund amounts. The existing demo student selector determines the active student. Example email addresses are placeholders. The browser clock determines follow-up dates, independently of the simulated meal service clock.

This is a single-browser demo. There is no authenticated server, staff authorization boundary, external email, payment processing or secure attachment store. Dashboard visibility is a UI simulation. Before using real records, validate each action and school membership on the server, separate private notes and contact fields from client responses, and implement secure storage, retention and audit controls.
