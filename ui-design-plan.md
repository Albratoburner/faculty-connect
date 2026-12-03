# Academic Recruitment Platform — UI Design Plan

## 1. Product overview

A recruitment platform connecting applicants seeking lecturing and teaching positions with colleges. The platform provides applicant background and credential verification before applications can be submitted.

### Core UI rules
- All logged-in users can browse published vacancies and view job details.
- Only applicants with active verification can apply for vacancies.
- College representatives can manage their own vacancies and applications.
- Administrators manage verification requests and institution approvals.
- Unverified applicants should still have a useful browsing experience, with clear prompts to complete verification.

## 2. Visual design direction

**Style:** Professional, academic, minimal, trustworthy and accessible.

| Design token | Suggested value |
|---|---|
| Primary | Navy `#14283F` |
| Action / accent | Blue `#2563EB` |
| Verified / success | Green `#15803D` |
| Pending / warning | Amber `#92400E` |
| Error / rejected | Red `#B91C1C` |
| Page background | `#F4F6FA` |
| Card surface | `#FFFFFF` |
| Primary text | `#111827` |
| Secondary text | `#475569` |
| Borders | `#E2E8F0` |
| Typography | Inter or Plus Jakarta Sans |
| Border radius | 8–12 px |
| Spacing | 4/8 px base scale |
| Icons | Lucide, consistent outline style |

Use generous whitespace, subtle borders, readable typography, and minimal shadows. Reserve green for confirmed verification and successful outcomes. Do not communicate status by color alone.

## 3. Information architecture

```text
Platform
├── Public pages
│   ├── Landing page
│   ├── How it works
│   ├── Login
│   └── Register (Applicant / College)
├── Applicant portal
│   ├── Find jobs
│   │   └── Job details → Apply / Get verified
│   ├── My applications
│   │   └── Application details
│   ├── Verification
│   ├── Profile
│   └── Notifications / Settings
├── College portal
│   ├── Overview
│   ├── Browse vacancies
│   ├── Manage vacancies
│   │   ├── Create / edit vacancy
│   │   └── Applicants → Candidate details
│   ├── Institution profile
│   └── Notifications / Settings
└── Admin portal
    ├── Overview
    ├── Browse vacancies
    ├── Applicant verification queue
    │   └── Verification review
    ├── College approvals
    ├── Vacancy moderation
    └── Audit history
```

## 4. Shared layout and navigation

- Public website: top navigation with logo, How it works, Login and Register.
- Authenticated desktop: left sidebar for role-specific navigation; top bar with page title, notifications and account menu.
- Applicant home screen: prioritize the job feed over a statistics-heavy dashboard.
- Mobile: collapsible navigation, stacked cards, filter drawer and full-width primary actions.
- Every authenticated role has access to the vacancy directory.

## 5. Public and authentication screens

| Screen | Main UI elements |
|---|---|
| Landing page | Hero, applicant and college CTAs, explanation of verification, how it works, FAQ |
| Login | Email, password, show password, forgot password, register link |
| Registration | Applicant or College role selection, account fields, terms and privacy acknowledgement |
| Password recovery | Email entry, confirmation, reset form |

Landing page headline suggestion: **Your next academic opportunity starts here.**

Primary CTAs: Find teaching jobs / Recruit educators. Both lead to the appropriate authenticated experience. Vacancy browsing requires login.

## 6. Applicant portal

### 6.1 Find jobs — primary home screen

- Heading and short description.
- Verification status banner with contextual CTA when needed.
- Search by job title, subject or college.
- Filters: location, department/subject, employment type, qualification and application deadline.
- Sort by newest or closing soon.
- Vacancy cards showing title, college, location, employment type, required qualifications and deadline.
- View details action available regardless of verification status.
- Pagination or load more; loading, empty and error states.

```text
+----------------------------------------------------------------+
| FacultyConnect                 Notifications     Account       |
+---------------+------------------------------------------------+
| Find jobs     | Find teaching opportunities                    |
| Applications  | [Verification pending — View status]           |
| Verification  | [Search jobs, colleges, subjects] [Search]     |
| Profile       | [Location] [Subject] [Job type] [More filters]  |
|               |                                                |
|               | Lecturer — Computer Science                   |
|               | Example College · Kathmandu · Full-time       |
|               | Master's required          [View details]      |
|               |                                                |
|               | Lecturer — Mathematics                        |
|               | Example Institute · Pokhara · Part-time       |
|               |                            [View details]      |
+---------------+------------------------------------------------+
```

### 6.2 Job details

Show title, institution, department, employment type, location, deadline, responsibilities, eligibility criteria and application requirements. Include an institution summary and a clear application action.

| Applicant state | Primary action |
|---|---|
| Not verified | Get verified to apply |
| Verification pending | View verification status |
| More information required | Complete verification |
| Verified | Apply now |
| Verification rejected | Review decision / resubmit where permitted |
| Verification expired | Renew verification |
| Already applied | View application |
| Vacancy closed | Applications closed (disabled) |

Closed vacancies and existing applications take precedence over new application actions. College and admin users can view vacancies but do not receive applicant application actions.

### 6.3 Verification center

Use a step-by-step interface with save-and-resume support:

1. Personal and identity details.
2. Academic qualifications.
3. Employment and teaching experience.
4. Supporting documents and references, where required.
5. Review details, consent to checks and submit.

Include an upload area with file requirements, file names, upload progress, replace/remove actions and validation messages. Do not expose private documents publicly.

After submission, show overall status, a timeline, requested corrections, and any next action. Distinguish verification from profile completion.

```text
+--------------------------------------------------+
| Verification                                     |
| Status: Under review                             |
|                                                  |
| [✓] Personal details                             |
| [✓] Academic qualifications                      |
| [✓] Experience and documents                     |
| [✓] Submitted                                    |
| [ ] Review completed                             |
|                                                  |
| Updates and requests from the verification team  |
+--------------------------------------------------+
```

### 6.4 Application form

For verified applicants, show a short form with prefilled profile information, relevant CV, optional cover letter and any vacancy-specific questions. Include a review screen and submission confirmation. Do not make users repeat information already supplied unless necessary.

### 6.5 My applications

List applied jobs with college, submission date, current status and View details action. Provide filters by status. Application details include a timeline and any interview information supplied by the college.

Suggested statuses: Submitted, Under review, Shortlisted, Interview, Selected, Not selected, Withdrawn.

### 6.6 Applicant profile

Sections: personal information, professional summary, subjects taught, education, teaching experience, CV and contact preferences. Show verification status separately. Explain when changes to verified information require re-verification.

## 7. College portal

| Screen | Main UI elements |
|---|---|
| Overview | Active vacancies, received applications, shortlisted candidates, recent activity, Post vacancy CTA |
| Institution onboarding | Institution information, contact representative, supporting evidence, approval status |
| Manage vacancies | Searchable table with title, status, deadline, applicant count and edit/close actions |
| Create/edit vacancy | Job title, department, qualifications, responsibilities, type, location, deadline, preview and publish |
| Applicants | Candidate table with name, qualifications, relevant experience, verification status and hiring stage |
| Candidate details | Professional profile, CV, verification scope and hiring actions |
| Institution profile | College branding, description, location and contact information |

### College recruitment workspace

```text
+----------------------------------------------------------------+
| College workspace                              [+ Post vacancy]|
+---------------+------------------------------------------------+
| Overview      | Active jobs     Applications     Shortlisted   |
| Vacancies     |     04              28               06        |
| Browse jobs   |                                                |
| Profile       | Lecturer — Computer Science                   |
|               | [All] [Under review] [Shortlisted] [Interview]  |
|               | Candidate     Verification       Status       |
|               | Candidate A   Verified           Submitted    |
|               | Candidate B   Verified           Shortlisted  |
|               |                                  [View profile]|
+---------------+------------------------------------------------+
```

Use an applicant table for the MVP; a Kanban hiring board can be introduced later. College accounts awaiting approval can prepare draft vacancies but cannot publish them (proposed rule).

## 8. Admin portal

| Screen | Main UI elements |
|---|---|
| Overview | Pending applicant reviews, college approvals, recent decisions |
| Verification queue | Search, status filters, submitted date, assigned reviewer, review action |
| Verification review | Applicant summary, restricted document viewer, evidence checklist, decision notes |
| College approvals | Institution details, evidence, approve/request information/reject actions |
| Vacancy moderation | Published jobs, reports, review and moderation actions |
| Audit history | Timestamp, reviewer, action and affected record |

### Verification review workspace

```text
+----------------------------------------------------------------+
| Verification review                         Request #EXAMPLE  |
+-----------------------------+----------------------------------+
| Applicant summary           | Document preview                 |
| Academic qualifications     |                                  |
| Employment history          | [Restricted document viewer]     |
|                             |                                  |
| Review checklist            |                                  |
| [ ] Identity checked        |                                  |
| [ ] Qualification checked   |                                  |
| [ ] Experience checked      |                                  |
+-----------------------------+----------------------------------+
| Decision notes                                                 |
| [Request information]       [Reject]             [Approve]     |
+----------------------------------------------------------------+
```

Require explicit confirmation and a reason for consequential review decisions. Keep internal reviewer notes and raw verification evidence restricted; show colleges only the appropriate verification summary and authorized application information.

## 9. Primary user flows

### Applicant

```mermaid
flowchart TD
    A[Register or log in] --> B[Browse vacancies]
    B --> C[View vacancy]
    C --> D{Actively verified?}
    D -->|Yes| E[Complete application]
    E --> F[Submit and track]
    D -->|No| G[Verification center]
    G --> H[Submit credentials]
    H --> I[View review status]
    I -->|Approved| C
    I -->|More information needed| G
```

### College

Register → Institution approval → Create vacancy → Preview → Publish → Review applicants → Shortlist → Update hiring outcome.

### Administrator

Open verification queue → Review applicant and evidence → Record decision → Approve, reject or request information → Applicant receives status update.

## 10. Reusable UI components

- App shell, sidebar, header, breadcrumbs and account menu.
- Buttons, inputs, dropdowns, checkboxes and form validation.
- Job cards, candidate cards, tables, search fields and filter controls.
- Verification status indicator, contextual banner, stepper and timeline.
- File uploader and access-restricted document viewer.
- Confirmation dialog, toast notifications, empty states, skeleton loaders and error messages.
- Pagination, tabs and responsive drawers.

## 11. Responsive and accessibility guidelines

Design initial frames at 1440 px desktop and 390 px mobile, then test intermediate widths. Keep navigation consistent, stack multi-column content on mobile, and replace wide tables with cards or accessible scrolling. Use visible keyboard focus, descriptive labels, accessible error messages, adequate contrast and touch targets of approximately 44 px. Provide status text alongside icons and colors.

## 12. Figma design order (MVP)

- [ ] Establish color, typography, spacing and component styles.
- [ ] Create shared navigation and authenticated layout.
- [ ] Design landing, login and role-based registration.
- [ ] Design applicant job feed and job details in verified and unverified states.
- [ ] Design verification form, submission confirmation and status screens.
- [ ] Design application form, confirmation and application tracking.
- [ ] Design applicant profile.
- [ ] Design college onboarding, dashboard and vacancy creation.
- [ ] Design college applicant list and candidate details.
- [ ] Design admin queue and verification review workspace.
- [ ] Add empty, loading, error, expired and permission-denied states.
- [ ] Adapt core screens to mobile and link the prototype flows.

## 13. Scope and assumptions

This is a UI ideation plan, not a final visual mockup or technical architecture. FacultyConnect is a placeholder brand. Colors, fonts, navigation, manual verification, institution approval and detailed hiring stages are proposed design defaults, not confirmed requirements. Example vacancies and counts are fictional. The exact verification criteria, document visibility policy, approval process and re-verification rules need product decisions before implementation. Payments, messaging, interview scheduling tools and automated verification are outside the initial UI scope.

The defining experience should remain simple: **Browse → Verify → Apply → Recruit.**
