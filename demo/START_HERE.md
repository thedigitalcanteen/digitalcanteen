# The Digital Canteen 0.6.4.1

Use fictional data only. From the project root, run `python -m http.server 8000 --bind 127.0.0.1 --directory demo`. Open http://127.0.0.1:8000/demo.html. Keep all roles in one browser profile for shared records. A separate port gives you a fresh simulation.

1. Choose School Manager. Open a summary or a break, then follow its link into Orders. Try searching T1400, applying filters and selecting orders. Order details open in a dialog.
2. Try Add order. Choose Sophie Thompson, an open break and a meal. Review wallet or cash, then enter the displayed fictional ID and confirm the payment separately. Check notifications and Order & Billing History as the parent.
3. Review a cancellation before committing it. Check affected orders, skipped orders and amount. A released reservation differs from an outstanding refund. No real payment or refund is made.
4. Compare Kitchen Staff, Kitchen Operations and Canteen Manager Orders. Try selecting only part of a classroom with delayed meals. Record a dispatch reason. Review the remaining packages separately.

This build covers the School Manager shell, Overview and Orders. Other school destinations retain earlier functions. See RELEASE.md for changes.
