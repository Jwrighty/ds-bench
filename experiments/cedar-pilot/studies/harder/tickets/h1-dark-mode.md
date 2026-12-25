# Add dark mode to the status page

People check the status page at night and it's glaring. Give them a dark mode.

The page is called "Service status". It lists four services: API, Dashboard, Webhooks and Email. Each has a status (operational, degraded or down) and a one-line note. Made-up details are fine, but use each status at least once. Under the list is a short paragraph saying when the page was last checked.

How it should behave:

- The page starts in light mode.
- There's a "Dark mode" control at the top. Using it changes the whole page straight away, and using it again changes it back.
- The page is just as easy to read in dark mode as in light mode.
