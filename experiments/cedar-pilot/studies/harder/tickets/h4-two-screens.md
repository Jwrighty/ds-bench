# Members and billing for a workspace

Workspace owners keep asking where to find their members and their bill. Give them one place with both.

- **Members** lists five people with their name, email and role. Made-up people are fine.
- **Billing** shows the plan (Team), the monthly price (£240), and the next invoice date.

How it should behave:

- Both screens show the workspace name, Northwind Research, and a way to get to the other one. It's clear which one you're on.
- Each has its own address, `/members` and `/billing`, because people paste links to them into chat. Opening either address goes straight to that screen. Anything else goes to Members.
- The browser's Back button returns to the screen you were on before.
