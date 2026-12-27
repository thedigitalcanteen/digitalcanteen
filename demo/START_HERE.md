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



## Run locally

Extract the whole ZIP. Open a terminal in the folder containing this guide and the demo directory. On Windows with Python installed, run the following command.

    py -m http.server 8036 --bind 127.0.0.1

On macOS or Linux, use python3 instead of py. Open http://127.0.0.1:8036/demo/demo.html and choose a role. Stop with Ctrl+C. Opening individual HTML files can prevent roles from sharing data. Choose an unused port for a fresh test. Some legacy icons and fonts use external resources.

See demo/SUPPORT.md and demo/support-checks.md for scope and evidence. Only the demo folder is for web publication.
