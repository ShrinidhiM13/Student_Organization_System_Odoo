1\. Club President — CRUD Permissions

•	Members: Create, view, edit, and delete member records,approve members application.

•	Committee \& Roles: Create different users for existing roles, view committee assignments, upgrade/downgrade member roles, and remove role assignments.Change anyones password.

•	Events: Create, view, edit, cancel, and delete events. Manage title, image, description, date and time, ticket price, access type (members-only or open to all), maximum participants, and maximum volunteers, assign/reassign event heads.

•	Fundraising Events: Create, view, edit, cancel, and delete fundraising events,targemt amount of collection,  assign event heads. Manage title, image, description, date and time, and maximum volunteers.

•	Announcements: Create, view, edit, publish, schedule, and delete announcements created by themselves or other authorized users. Send bulk emails to participants of a specific event.

•	Internal meeting Announcements for members and tressury and others. Except externals. Bulk email

•

•	Volunteers: Assign, reassign, and remove volunteers from events and fundraising activities.Approve volunteer applications.

•	Membership Plans: View plan details, update membership fees and benifits, and activate/deactivate fixed monthly and yearly plans. Configure fixed percentage discounts for members on event tickets and merchandise.

•	Merchandise: Add products, view products and orders,, check payment status from razorpay, update product details, prices and stock availability, and archive products.Members only merchandise toggle button.

•	Expense Claims: Submit personal expense claims with receipts to the Treasurer for reimbursement and track claim status. The President cannot approve their own claims.

•	Dashboards \& Reports: View essential club-wide statistics, membership counts, upcoming events, registrations, volunteer participation, merchandise orders, and fundraising progress. View financial summaries and reports, including revenue, expenses, and balances, without directly managing financial transactions.

•	Audit Logs: View administrative activities and changes made by the President, committee members, Treasurer, Event Heads, and other authorized users.

•	Keep histoy of events and details also update blogs in the public website cms.

•	Enter manual incomes like donations/internal selling etc. Just amount and description is enough.

Restrictions \& Business Rules

•	Financial management: The Treasurer manages financial transactions, expense approvals, reimbursements, and financial records.

•	Expense approval: The President may submit personal expense claims but cannot approve their own claims.

•	Record integrity: Financial records and audit logs cannot be modified or permanently deleted by ordinary administrators.

•	Critical records: Prefer archiving or soft deletion over permanent deletion to preserve historical data and reporting accuracy.

•	Role-based access: Users can perform only the actions permitted by their assigned roles. Role changes must follow the system's authorization rules.

•	Event cancellation: Cancelled events must retain their historical details, registrations, ticket records, and associated financial data.

 

2\. Treasurer — CRUD Permissions

•	Financial Dashboard: View total income, expenses, available balance, outstanding reimbursements, membership dues collected, event revenue, merchandise revenue, and fundraising income. Filter financial summaries by date, event, and transaction type.If expense>revenue show alert in the dashboard and suggest to arrange fundraising events to balance the expense and revenue.

•	Membership Dues: View membership payments, track pending and completed payments, identify failed transactions, and reconcile membership revenue with payment records. Membership plan creation and fee changes remain under the Club President.

•	Event Revenue: View ticket sales, ticket prices, member discounts, payment status, refunds, and revenue for individual events. Reconcile Razorpay payments and generate event-wise financial summaries, add sponsers of an event should be displayed under event details. ie(Sponsered by company 1, cimpany 2 highlisth this in ui), also add receipt genration for sponsers name, amt, notes.

•	Fundraising Revenue: Record and track fundraising income, donations, collection details, and associated expenses. View fundraising event-wise profit or loss.

•	Merchandise Revenue: View product orders, order totals, payment status through Razorpay, refunds, and merchandise revenue. Reconcile payments against merchandise orders.

•	Budgets: Create and manage budgets, allocate funds to events and fundraising activities, set spending limits, track actual spending against budgets, and update budget allocations with appropriate authorization.

•	Expenses: Create, view, edit, and categorize club expense records according to events. Attach receipts and invoices, record payment methods, associate expenses with events or activities, and track approved and pending expenses.

•	Expense Claims \& Reimbursements: View expense claims submitted by the President, Event Heads, volunteers, and other authorized users. Approve or reject claims with reasons, request additional receipts, record reimbursement payments, and update claim statuses. The Treasurer cannot approve their own claims. Keep history and satus.

•	Financial Transactions: View and reconcile incoming and outgoing transactions, record verified offline cash payments, track payment references, identify duplicate or failed transactions, and maintain accurate financial records. Payment gateway transactions must be verified against Razorpay records.

•	Financial Reports: Generate, view, filter, and export income and expense statements, budget-versus-actual reports, event-wise profit/loss reports, merchandise sales reports, fundraising reports, reimbursement summaries, and semester-end financial statements-- all immutabe.

•	Audit Logs: View financial activity logs, including payment changes, expense approvals, reimbursements, refunds, and budget modifications.

Restrictions \& Business Rules

•	Financial authority: The Treasurer manages financial records, expense approvals, reimbursements, and authorized financial operations.

•	Payment verification: Razorpay transactions must be verified against gateway records or trusted payment webhooks; users cannot manually mark unverified online payments as successful.

•	Record integrity: Financial transactions, completed payments, audit logs, and historical records cannot be permanently deleted or silently modified. Corrections must be recorded as adjustments or reversals.

•	Separation of responsibilities: The Treasurer manages financial operations but cannot independently change membership pricing, membership discounts, event details, or merchandise pricing unless separately authorized.

•	Access control: Financial reports and sensitive payment details are accessible only to authorized users.

•	Historical accuracy: Cancelled events, refunds, reimbursements, and archived records must remain available for financial reporting and audit purposes.

 

3\. Event Head — CRUD Permissions

•	Assigned Events: View events assigned by the Club President. Edit event descriptions, images, schedules, and other permitted details.

•	Fundraising Events: View and manage assigned fundraising events. Update descriptions, images, schedules, and volunteer requirements. Track fundraising progress.

•	Event Tasks: Create, view, edit, assign, reassign, and delete tasks associated with assigned events or fundraisers to volunteers. Set task descriptions, deadlines, priorities, and completion status.

•	Volunteers: View available and assigned volunteers, assign or reassign volunteers to event tasks, track participation, and remove assignments. Access only volunteers associated with assigned activities.

•	Event Registrations \& Ticketing: View participant registrations, ticket types, ticket purchase status, and remaining capacity. Monitor ticket sales and member discounts. Do not manually mark unverified online payments as successful.

•	Attendance \& Check-in: Scan QR tickets, verify ticket validity, mark attendees as checked in, and view attendance statistics. Prevent duplicate check-ins and flag invalid or already-used tickets.

•	Announcements: Create and manage announcements for assigned events, including schedule changes, instructions, reminders, and updates. Send event-specific bulk emails to registered participants, subject to communication permissions. uSe rich text editor for announcements.(eg Manage number of rounds of events, announce qaulifiers. Winners and runners. )(Use website announcement+SMTP)

•	Event Expenses: Submit expense claims for assigned events with descriptions, amounts, categories, and receipt attachments. Track claim status and respond to requests for additional documentation. The Event Head cannot approve their own claims or modify financial records.

•	View participant lists- obtain phone numbers direct call button

•	Invoive generation:If  fundraising events collect payments no razorpay, cash only. It should be updating the collected amount out of target and revenue should update realtime.

Restrictions \& Business Rules

•	Scoped access: Event Heads can manage only the events and fundraising activities assigned to them.

•	Financial authority: The Treasurer manages financial transactions, expense approvals, reimbursements, budgets, and official financial records.

•	Payment integrity: Online payments must be verified through Razorpay or trusted payment records. Event Heads cannot alter verified payment records.

•	Record integrity: Ticket transactions, attendance history, financial records, and audit logs cannot be permanently deleted or silently modified.

•	Cancellation: Cancelled events must retain their registration, ticket, attendance, volunteer, and financial history.

•	Privacy: Event Heads can access participant information necessary to manage their assigned activities but cannot access unrelated membership or financial records.

 

4\. Member — Permissions \& Features

•	Membership: View membership details, membership status, validity period, benefits, and digital membership card. Renew monthly or yearly membership and view payment history.

•	Events: Browse eligible events, register, purchase tickets, apply membership discounts, view ticket details, and access QR tickets for check-in, voluneetr for events. 2 button next to event (participate/volunteer).Event history.

•	Merchandise: Browse products, view prices and availability, order merchandise, select sizes where applicable, pay online, and track order and payment status.Collect from campus.

•	Announcements: View club announcements, event updates, meeting schedules, deadlines, and important notifications.

•	Volunteer Opportunities: Browse available volunteering opportunities, apply to volunteer, view assigned tasks, update task progress, and track assignment status.

•	Expense Claims: Submit expense claims with receipts for approved club activities and track reimbursement status.

•	Profile: View and update permitted personal details, contact information.

•	Dashboard: View membership status, upcoming registered events, purchased tickets, merchandise orders, volunteer assignments, and recent announcements.

Restrictions \& Business Rules

•	Members can access member-only events, discounts, and benefits only while their membership is valid.

•	Members cannot access other members' private information or administrative features.

•	Members cannot modify ticket prices, product prices, payment records, or official membership records.

•	Volunteer assignments and expense reimbursements are subject to approval and club policies.

 



5\. Volunteer — Permissions \& Features

•	Volunteer Opportunities: View available opportunities, apply for event or fundraising assignments, and view application status.

•	Assigned Tasks: View assigned tasks, deadlines, priorities, instructions, and event details. Update task status and mark tasks as completed.

•	Event Operations: Access assigned event information, assist with registration, scan QR tickets of event participants, check in attendees, and view check-in status.

•	External events(Open for all):scan QR tickets of all.

•	Fundraising Activities: View assigned fundraising responsibilities, record permitted collection details, and update activity progress.

•	Merchandise Assistance: Help with merchandise distribution,verify purchase records while buyer collects, and update fulfillment status where authorized.

•	Expense Claims: Submit expense claims with descriptions, amounts, and receipt attachments for club-related purchases. Track approval and reimbursement status.

•	Announcements: View announcements and instructions relevant to assigned events and fundraising activities.

•	Dashboard: View assigned events, upcoming shifts, task deadlines, completed tasks, and expense claim statuses.

Restrictions \& Business Rules

•	Volunteers can access only assigned tasks and the information necessary to perform them.

•	Volunteers cannot approve their own expense claims or independently modify financial records.

•	Volunteers cannot access membership administration, committee management, or club-wide financial reports.

•	A member can also be a volunteer; volunteering is an assignment and does not replace membership status.

 



6\. Visitor / Non-Member — Permissions \& Features

•	Public Events: Browse public events, view descriptions, images, schedules, ticket prices, venue details, and remaining availability.

•	Ticket Purchases: Purchase tickets for eligible public events, complete online payments, and access ticket confirmations and QR tickets.

•	Merchandise: Browse available merchandise, view product details, prices, sizes, and stock availability, and place orders. History of orders. ENter delivery address.



•	Announcements: View public announcements, event updates, and organisation information.

•	Profile \& Orders: Manage permitted personal details and view their own ticket purchases, orders, and payment status.

Restrictions \& Business Rules

•	Visitors cannot register for members-only events unless they become eligible members.

•	Membership discounts and member-only benefits are available only to eligible members.

•	Visitors cannot access private announcements, member directories, volunteer tasks, or administrative dashboards.

•	Online payments must be verified through the payment gateway before tickets or orders are marked as paid.

•	Strictly no discounts on any events or merchandise.







Antigravity Implementation Prompt — Production-Ready Role \& Permission Management

Act as a senior backend engineer and software architect. Inspect the existing Skyline Student Organization System codebase, database schema, authentication, authorization, and all related modules. Implement robust role upgrades and downgrades without breaking existing functionality.

1\. Core Requirement

A user's role change must never create a duplicate account, delete their profile, or erase their historical data. Roles and permissions must be managed separately from user identity, membership, event assignments, and transaction history.

Example: When a Member is promoted to Event Head, the same user account and user ID must be retained. Their membership remains intact, and they gain Event Head permissions only for the events assigned to them.

2\. Role Management

Support the existing roles:

•	Club President

•	Treasurer

•	Event Head

•	Member

•	Volunteer

•	Visitor / Non-Member

Implement the following:

•	Promote or downgrade users between authorized roles.

•	Assign multiple compatible roles to one user when required.

•	Assign Event Heads to specific events or fundraising activities.

•	Track role assignment start dates, end dates, assigning administrator, and reason for the change.

•	Maintain a complete history of role changes.

•	Revoke permissions immediately when a role is removed or downgraded.

•	Prevent unauthorized users from assigning privileged roles to themselves or others.

•	Protect critical roles and enforce appropriate authorization rules.

Do not assume that membership status and system roles are interchangeable. A Member can simultaneously be an Event Head or Volunteer while retaining their membership benefits.

3\. Preserve All Historical Data

Role changes must not delete, reset, or modify existing records, including:

•	User profile, login credentials, and account ID.

•	Membership plan, validity, dues, and payment history.

•	Event registrations, purchased tickets, QR codes, and attendance.

•	Merchandise orders, payment records, and collection history.

•	Volunteer applications, task assignments, and completed tasks.

•	Expense claims, receipts, approval history, and reimbursements.

•	Announcements, event participation history, and audit logs.

Use existing relationships and stable user IDs to preserve ownership and references. Do not create new user records when promoting or downgrading someone.

4\. Role Change Workflows

Member → Event Head

•	Keep the existing account and membership active.

•	Grant Event Head permissions for explicitly assigned events only.

•	Preserve previous registrations, tickets, orders, and volunteer history.

•	Display the new role and assigned events in the user's dashboard.

•	Record the role change in the audit log.

Event Head → Member

•	Revoke Event Head permissions immediately.

•	Preserve all event history, attendance, announcements, expense claims, and completed tasks.

•	Identify unfinished tasks and active event responsibilities.

•	Require the Club President to reassign those responsibilities where necessary.

•	Preserve historical attribution to the former Event Head.

Member → Volunteer

•	Keep the Member role and membership benefits.

•	Add volunteer status through event-specific or fundraiser-specific assignments.

•	Grant access only to assigned tasks and authorized event operations.

Volunteer → Member / Removal of Volunteer Assignment

•	End the relevant volunteer assignment without deleting its history.

•	Preserve completed tasks, attendance actions, submitted expenses, and reimbursements.

•	Revoke access to tasks and information no longer required.

Treasurer or Club President Role Changes

•	Apply stricter authorization checks.

•	Prevent accidental removal of the last authorized Club President or other required critical role.

•	Require an authorized handover before transferring critical responsibilities.

•	Preserve financial approvals, historical transactions, and audit logs.

5\. Database Design

Inspect the existing schema before making changes. Reuse existing tables where possible and create or modify structures only when necessary.

Use an appropriate normalized design for:

•	Users: Stable account identity and profile information.

•	Memberships: Membership status, plan, validity, and payment references.

•	Role Assignments: User ID, role, scope, assigned date, expiry/end date, assigned by, and reason.

•	Event Assignments: User ID, event ID, assignment type, and status.

•	Audit Logs: Actor, affected user, action, previous values, new values, timestamp, and reason.

Use foreign keys and appropriate database transactions. Prevent duplicate active assignments where inappropriate. Keep historical role assignments instead of overwriting the only record of a previous role.

Adapt this design to the existing database and ORM rather than rebuilding the application from scratch.

6\. Security and Authorization

•	Enforce role-based access control on the backend, not just in the frontend.

•	Enforce event-level permissions for Event Heads.

•	Revalidate authorization on every protected API request.

•	Invalidate or refresh authorization caches and sessions when permissions change.

•	Never trust a role supplied by the client without server-side verification.

•	Do not allow users to approve their own expense claims.

•	Preserve financial records and audit logs as immutable historical records; corrections must use authorized adjustments.

•	Implement secure password-reset workflows instead of exposing or retrieving passwords.

7\. UI Requirements

Integrate the implementation into the existing interface.

The Club President should be able to:

•	View a user's current roles and membership status.

•	Promote or downgrade a user through a confirmation dialog.

•	Assign and remove Event Heads from specific events.

•	View previous roles and role-change history.

•	Enter a reason for each role change.

•	See warnings about unfinished tasks or active responsibilities before removing a role.

Display clear success and error states. Do not show permissions that the current user is not authorized to use.

8\. Testing \& Acceptance Criteria

Verify all of the following:

1\.	Promoting a Member to Event Head retains the same user ID and all historical records.

2\.	The user receives only the permissions associated with their authorized roles and assignments.

3\.	Downgrading an Event Head revokes privileged access without deleting event history.

4\.	Removing a volunteer assignment preserves completed tasks and expense records.

5\.	Historical records continue to reference the correct user after any role change.

6\.	Unauthorized role changes are rejected by the backend.

7\.	Concurrent role updates do not produce inconsistent assignments.

8\.	Critical financial and audit records cannot be silently altered or deleted.

9\.	Existing login, membership, event registration, ticketing, merchandise, and reimbursement workflows continue to work.

10\.	Automated tests cover promotion, downgrade, multiple roles, assignment scope, authorization, and historical data preservation.

Implementation Instructions

•	First inspect the current codebase, authentication flow, database schema, and permission checks.

•	Identify the smallest safe set of changes needed.

•	Implement the complete feature in the existing application.

•	Create database migrations where necessary and preserve existing data.

•	Do not replace the backend architecture, recreate the application, or introduce unnecessary dependencies.

•	Run available migrations, tests, and build checks.

•	Report the files changed, migrations added, tests performed, and any unresolved issues.

Success criterion: Roles determine what a user can do today; historical records permanently preserve what the user did in the past, subject to applicable retention policies.

