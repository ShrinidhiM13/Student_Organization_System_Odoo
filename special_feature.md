# Antigravity Implementation Prompt — Skyline Student Organization System

Study the existing project codebase and the provided Student Organization System problem statement. Implement the following four features directly into the existing application, integrating them with its current modules, database, UI, authentication, and permissions.

Do not build a separate application. Follow the existing architecture, coding conventions, and design system. Implement functional features, not mockups or placeholder buttons.

## 1. Seat Rescue — Automatically Fill Cancelled Spots

- When an event sells out, display a popup stating that tickets are sold out, allowing users to join the waitlist and view their current position.
- Limit the waitlist to 20% of the event's total ticket capacity. Define a sensible rounding rule for small capacities.
- Apply First Come, First Served (FCFS) priority.
- When a confirmed attendee cancels, initiate their eligible refund and allocate the released seat to the next eligible waitlisted user. Define a reliable allocation and payment workflow that prevents overselling and duplicate bookings.
- Update waitlist positions and booking statuses promptly.
- Integrate SMTP email notifications for joining the waitlist, position changes, seat availability, ticket confirmation, and unsuccessful allocation.
- Handle payment failures, refund failures, expired offers, and repeated cancellation requests.
- Integrate with Events, Ticketing, Memberships, Payments, and Financial Management.

## 2. Receipt-to-Books — Expenses Without Paperwork

- Allow volunteers to upload receipt images using their camera or attach files.
- Extract merchant name, date, amount, tax, and other relevant fields using OCR or receipt-processing technology.
- Allow users to review and correct extracted information before submitting an expense.
- Provide manual entry when receipts are unreadable, unsupported, incomplete, or extraction fails.
- Detect potential duplicate receipts and suspicious expenses. Display warnings to the treasurer during review, including reasons and links to potentially matching records.
- Allow the treasurer to approve, reject, or request corrections.
- Link expenses to the relevant volunteer, event, fundraiser, budget, receipt, and reimbursement.
- Maintain approval history and integrate approved expenses and completed reimbursements with the financial ledger.
- Do not automatically reject an expense solely because it triggers a duplicate or suspicious-entry warning.

## 3. Archives and Blogs

- Implement blog creation and editing with rich-text content, images, captions, categories, tags, and author details.
- Support drafts, reviews, approvals, scheduled publishing, publication, unpublishing, and archiving.
- Create searchable historical event archives and link articles to their associated events.
- Support public and member-only content with appropriate access controls.
- Include SEO metadata, accessible image descriptions, responsive layouts, and content moderation.
- Maintain content version history and preserve previously published versions.
- Include editorial permissions, image usage permissions, and privacy safeguards.
- Clearly distinguish announcements, blog articles, and permanent event archives.
- Integrate with Events, Announcements, Club Memory, Members, and the public-facing website.

## 4. Club Memory — Leadership Handover & Historical Knowledge

Build a leadership handover system that transfers historical knowledge and operational responsibilities when a president, treasurer, event organizer, or volunteer lead leaves their role.

- Allow outgoing and incoming leaders to manage handovers, responsibilities, deadlines, pending tasks, and completion status.
- Automatically collect relevant historical records, including previous events, financial reports, budgets, expenses, fundraising results, meeting decisions, documents, and completed projects.
- Provide an incoming leader dashboard showing historical context, ongoing activities, unresolved issues, upcoming deadlines, and recommended next steps.
- Provide handover checklists for reviewing documents, pending approvals, incomplete tasks, and important responsibilities.
- Support acknowledgement by outgoing and incoming leaders.
- Transfer appropriate role permissions and responsibilities while revoking outgoing role-specific access when necessary.
- Preserve original authorship, historical records, and audit trails.
- Clearly identify missing information and unresolved financial discrepancies.
- Provide historical search by academic year, semester, role, event, project, and record type.
- Integrate with Members & Roles, Events, Finance, Fundraising, Volunteers, Tasks, Merchandise, Announcements, Documents, and Audit Logs.

## Implementation Requirements

1. Inspect the existing codebase, database schema, routes, authentication, and UI before making changes.
2. Reuse existing components, services, and data models wherever appropriate.
3. Implement the required backend logic, database changes, frontend screens, validations, permissions, and integrations.
4. Ensure financial records remain consistent and sensitive information is protected.
5. Configure SMTP using environment variables. Never hardcode credentials.
6. Implement proper loading, empty, success, and error states.
7. Add database migrations and tests for critical workflows, including waitlist allocation, payment/refund handling, duplicate expense warnings, content permissions, and leadership handovers.
8. Avoid unnecessary dependencies, unrelated features, and changes to existing functionality.
9. Do not use hardcoded sample data as a substitute for working application functionality.
10. Run available tests, fix errors, and verify that the new features work with the existing system.

Implement only these four features and their necessary supporting functionality. Do not redesign unrelated modules or add other features beyond what is required to make these work correctly.