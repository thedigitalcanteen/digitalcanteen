# TDC 0.6.1 kitchen review for the 0.6.2 package

## Comparison

Compared all eight 0.5.7 kitchen HTML files with 0.6.0.4. The templates differed only in the files they loaded. Rendered differences came from the shared scripts and CSS. In particular, added tools pushed the break filters to another row in Current Orders, the support launcher added vertical space, and Print appeared between the item count and View Details on each queue card.

- Restored the single desktop toolbar and original card footer. Printing remains available from View Details, Print labels and the Preparation List.
- Retained the three Current Orders tabs, class and search filters across tabs, the Overview board, the Upcoming Orders date selector and the original Order History groups. The history search now matches meals as well.
- Used two rows of controls at common tablet widths and compact status tabs for phones. Added native order dialogs and restored the Preparation List popup even when opening the older bookmarked URL.
- Preserved kitchen-only Settings, the legacy read-only subscription preview, manager access, and the dedicated support entry. The subscription preview remains outside the kitchen navigation.
- Flagged newly restricted items on earlier orders for manual review. The warning does not cancel an existing purchase.

## Browser checks

Chromium, local fictional data. All eight kitchen routes fit 320, 390, 820, 1030 and 1366 CSS pixels without horizontal page overflow. Preparation List opened and closed in place on all five ordering routes. Tested the legacy fragment, full-screen mode, class and individual grouping, preparation, ready, student ID handover, six class deliveries including one saved missing-meal exception, cancellation into refund review and typed scanner lookup. Checked preparation previews for A4, A5, Letter, 58 mm and 80 mm. All six label preview formats produced 49 individual labels for 49 eligible orders.

RFP section 6.1 still requires production authentication, validated dietary data, authorized staff assignment, physical scanner and printer validation, and transactional confirmation emails. Local demo tests do not establish those capabilities.
