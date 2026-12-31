# Digital Library (DLS) – plan (PAUSED 31/12/2026)

> **Status:** paused on 31/12/2026 – the user moved to new CMSS work. Nothing of DLS is built in `index.html` yet.
> Start again from here when the user says "DLS sharu karo".

## Source files
- Spec: `documents/DLS/Digital Library screens and fields for UI design.pdf` (22 pages, 22 screens, Release 1, scope "proposed, not signed off"). Text copy can be made with `pdftotext -layout`.
- Reference demo by a front-end developer: `digital-library-demo.html` in the project **root** – **do NOT commit it** (user, 31/12). Open it at `http://localhost:5174/digital-library-demo.html`; its "Demo screens" button jumps to every screen and switches the role.

## Screens (IDs from the PDF)
| Part | IDs | Users |
|---|---|---|
| Public library (no login) | P1 Public home, P2 Search results, P3 Resource detail, P4 Subject collection, P5 Report a problem (modal) | Public visitor |
| Student | S1 My library, S2 Search college library, S3 Course detail, S4 Document reader (basic version only), S5 Video link viewer, S6 Join a course by code (modal) | Student |
| Professor | T1 My courses, T2 Create / edit course (4-step form), T3 Add / edit resource (side panel), T4 Preview as student, T5 Publish confirmation (modal) | Professor |
| Librarian | A1 Catalogue list, A2 Add / edit public resource, A3 Subjects and tags, A4 Problem reports | Librarian |
| College admin | A5 Publishing permissions, A6 Audit log | College Admin |

## Roles (agreed plan, 31/12)
- Public visitor: no role – a separate login-free page `digital-library.html` (simple header: logo, search, language, "Sign in to your college library" → our Sign In).
- Student: existing role. Home Quick Services gets a **Digital Library** card → S1. Student pages full width like Scholarship, header buttons My Library / Search / Public library.
- **3 new roles** in the existing header role switcher `#roleSel` (10 → 13 roles), each with its own sidebar (`data-role`) and home (`ROLE_HOME`):
  - **Professor** → home T1 My courses.
  - **Librarian** → home A1 Catalogue (+ A3, A4).
  - **College Admin** → home A5 Publishing permissions (+ A6).

## Build order (phases)
1. **Phase 1 – Public library P1–P5** (PDF says start with P1–P4; no login, no role needed). ← start here
2. Phase 2 – Student S1–S6 (+ Home card).
3. Phase 3 – Professor T1–T5 (+ Professor role).
4. Phase 4 – Librarian / College Admin A1–A6 (+ 2 roles).

## How to build (rules)
- Only our Design System (`css/usk-design-system.css`, `.ui-*`): page head, DS Advanced Filter (Apply + red Cancel + chips), tables + `pagerHtml`, `.ui-select`, `.ui-drawer`, `.ui-confirm`, accordion, stepper (scholarship form layout for T2), badges.
- Use the developer demo only for fields, flow and states – **not** its CSS, icons, native `<select>` / `<dialog>`, old USK logo, or its own login / portal.
- Gaps to add to the DS first: tabs (S2, A3), reading progress bar (S1, S4), any missing icons (book, video, link …).
- Status badges: Draft grey, Published green, Unpublished orange, Archived blue, "New".
- Dates DD/MM/YYYY. Dummy data only (~40 public resources, 4–5 courses; no real copyrighted files).
- States to design: loading, empty, no results, no access, upload failed, source unavailable, "Leave without saving?".
- Test 1366 + 375, no sideways scroll, no console errors.

## Review notes on the developer demo (31/12)
- Good: all 22 screens + login + portal, hash routes, no console errors, no sideways scroll at 375, flows match the PDF.
- Different from our project: own CSS / tokens / classes, own 34 icons, native selects and dialogs, old "Uccha-Shiksha Samiksha Kendra" logo, always-open filter cards, dates like "30 Dec 2026", its own login and portal, public header links cut at 375.

## Open decisions (from the PDF, design assumes the first value)
- Who gives publishing permission (principal / HOD / librarian) → assumed College Admin role.
- Approval before publishing → assumed no approval step.
- Teaching / elective data from another system → assumed permission given by hand, electives by course code.
- Replaces the existing E-Library entry? → assumed separate app inside USK.
- File types, size limits, download policy → the proposed values in the PDF.
- Final app name and logo → "Digital Library".
