# Let people edit their own profile settings

Right now someone has to email support to change their details. We want a settings screen where they can do it themselves.

What they can change:

- Display name. Required, 40 characters at most.
- Contact email. Required, and it has to look like a real email address.
- How often they get the activity digest: daily, weekly or never.
- Whether teammates can see their email address.

Start with these details filled in: Priya Raman, priya@example.com, weekly digest, email address visible to teammates.

How it should behave:

- Nothing changes until they save.
- If something is wrong when they try to save, don't save. Tell them what to fix, next to the thing that needs fixing.
- When the save works, let them know.
