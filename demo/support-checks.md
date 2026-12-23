## Support • 0.6.2

The dedicated support page replaces the separate launcher bar and modal. A sidebar link serves desktop layouts. The header shortcut serves phones and touch tablets. Family users can also reach Support through Account or choose a child from My Children.

- Local Chromium tests checked the six role portals at widths of 320, 390, 820, 1024 and 1366 CSS pixels. The support shortcut had no measured sibling overlap or horizontal page overflow on the tested pages.
- An 820-pixel touch-tablet test showed both Cart and Help, with separate tap areas. My Children opened a filtered support view and preselected the same child when creating a request. FAQ search and the new-request form were checked.
- A student submitted a missing-meal request. The same reference reached the parent and kitchen. Kitchen saw no contact fields. The canteen manager saw contact details, added an internal note and escalated the case. School verified it, and TDC recorded a simulated AED 6.49 refund. The student saw the refund and could not see the internal note. The parent-only policy blocked student submission.

RFP section 12 guides this work. Existing follow-up messages remain available in the demo. No live chat or email service was added. The role selector and visibility rules are browser simulations. Production deployment requires server-side authentication and authorization.

## 0.6.2.1

The Support route now uses the existing dashboard shell. Chromium checks followed the redirects for all six roles, inspected the native navigation and headers at 390 and 1366 CSS pixels, and switched from the manager Support screen to Orders. The parent form offered both linked students and refreshed the associated order choices.

The updated ticket test created a student report, opened it as a parent, started a kitchen review, sent a private note into Manager Review, confirmed that a canteen manager saw the same reference and note, then escalated through school verification and TDC refund. The student saw the refund, no manager internal note, and the parent-only submission restriction.
