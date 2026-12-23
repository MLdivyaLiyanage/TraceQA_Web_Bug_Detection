# Run TraceQA

Double-click `start.bat` on Windows, then open http://127.0.0.1:8765.
Python 3 is required. Alternatively run `python serve.py` from this folder.
Keep the server window open while using the application. Press Ctrl+C to stop it.

## Pages

- login.html — sign in
- register.html — create a local demo account
- dashboard.html — testing overview
- new-test.html — configure and simulate a test
- test-reports.html — execution reports
- diagnostic-reports.html — diagnostic reports
- manual-review.html — review queue
- run.html?id=TR-1014 — execution details
- diagnosis.html?id=TR-1014 — diagnosis and evidence

Shared page layout is in layout.js. URL navigation is in routing.js.
Styles, authentication and application logic remain shared across pages.
Old hash links continue to redirect to the corresponding page.

Accounts and test data are stored in this browser. Use sample credentials.
Authentication and test execution are demonstrations. Flask authentication,
Playwright execution and model inference require backend integration.
Browser data from the earlier file-based version is available when opening files
in the same browser context. Localhost uses its own browser storage.
