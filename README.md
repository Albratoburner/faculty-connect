# FacultyConnect UI prototype

A working, role-based UI prototype built from `ui-design-plan.md`. Every screen has real interactions (search, filters, forms, status transitions, approvals, moderation and notifications); changes persist in the browser via `localStorage`.

## Run

```bash
npm install
npm run dev
```

Open the URL printed by Vite (by default http://localhost:5173).

## Demo accounts

Password for all accounts: `demo1234`. You can also use the one-click demo chips on the login page, or switch accounts from the top-right account menu while signed in.

| Role | Account | State |
|---|---|---|
| Applicant | `anisha@demo.edu` | Verified, with applications |
| Applicant | `bibek@demo.edu` | Verification under review |
| Applicant | `samjhana@demo.edu` | More information required |
| Applicant | `rajan@demo.edu` | Verification rejected |
| Applicant | `meera@demo.edu` | Verification expired |
| Applicant | `suman@demo.edu` | Not verified |
| College | `college@demo.edu` | Approved institution |
| College | `newhorizon@demo.edu` | Awaiting approval (drafts only) |
| Admin | `admin@demo.edu` | Reviewer account |

## Flows to try

1. **Browse → verify → apply:** sign in as `suman@demo.edu`, open a vacancy, use "Get verified to apply", complete the 5-step verification (save and resume works), then switch to `admin@demo.edu` and approve it from the verification queue. Switch back and apply to the vacancy; track the application and withdraw it.
2. **College workspace:** sign in as `college@demo.edu`, post a vacancy with preview, publish it, review applicants and change their hiring stage. Switch to `newhorizon@demo.edu` to see that publishing is blocked until approval.
3. **Admin reviews:** approve/request information/reject verification requests and college approvals, flag or remove vacancies in moderation, and check the audit history.
4. **Responsive:** narrow the window to see the collapsible sidebar, stacked cards and full-width actions.

To restore the original sample data, open Settings → Demo data → Reset demo data.
