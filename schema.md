\# Antigravity Prompt — Production-Ready Prisma Database Schema



Act as a senior database architect and Prisma ORM expert. Thoroughly analyze the existing application codebase, functional requirements, business workflows, user roles, permissions, and data relationships. Design and implement a \*\*clear, normalized, optimized, scalable, and production-ready Prisma schema\*\* that accurately supports the complete application.



\## Objectives



\- Follow database normalization principles and eliminate unnecessary duplication, inconsistent relationships, and redundant fields.

\- Design a clear, maintainable data model with meaningful entity names, consistent naming conventions, and appropriate field types.

\- Establish correct one-to-one, one-to-many, and many-to-many relationships based on actual business requirements.

\- Use appropriate primary keys, foreign keys, unique constraints, composite constraints, indexes, and database-level integrity rules.

\- Choose suitable scalar types, enums, timestamps, monetary representations, and nullable fields.

\- Design for efficient querying, pagination, filtering, sorting, reporting, and transactional operations.

\- Support future growth without unnecessary complexity, premature abstraction, or overengineering.



\## Schema Design Requirements



1\. \*\*Requirements analysis:\*\* Inspect the complete application and identify entities, attributes, relationships, lifecycle states, constraints, and business rules before designing the schema.



2\. \*\*Relationship integrity:\*\* Ensure every relationship represents a real business association. Avoid storing related information redundantly or using serialized JSON fields where relational tables are more appropriate.



3\. \*\*Normalization:\*\* Apply appropriate normalization, generally up to 3NF where practical. Denormalize only when justified by measured performance needs, and document the trade-offs.



4\. \*\*Performance:\*\* Add indexes based on expected query patterns, foreign-key lookups, filtering, sorting, uniqueness requirements, and reporting workloads. Avoid unnecessary indexes.



5\. \*\*Data integrity:\*\* Use appropriate unique constraints, foreign keys, defaults, required fields, check constraints where supported, and suitable deletion/update behavior. Never rely exclusively on frontend validation.



6\. \*\*Lifecycle management:\*\* Model statuses, expiry, cancellation, archival, historical records, and soft deletion where required by business rules. Preserve historical references and prevent accidental cascading deletion of critical data.



7\. \*\*Role and permission management:\*\* Model identity, role assignments, scoped permissions, and domain-specific assignments appropriately. Role changes must not erase user history or require duplicate accounts. Support historical role assignments where needed.



8\. \*\*Financial integrity:\*\* Use precise monetary types rather than floating-point numbers. Preserve transaction history, payment references, refunds, reimbursements, and financial auditability. Support safe transactional updates and idempotent payment processing.



9\. \*\*Auditability:\*\* Design suitable structures for tracking important changes, actor identity, timestamps, and relevant before/after values. Protect audit history from unauthorized modification or deletion.



10\. \*\*Scalability:\*\* Consider realistic growth, concurrent updates, transaction boundaries, connection efficiency, and future schema evolution. Use database-specific features only when supported by the selected database.



\## Prisma-Specific Requirements



\- Follow the conventions and syntax of the installed Prisma version.

\- Use appropriate model, field, enum, relation, and mapping definitions.

\- Configure explicit relation names when needed to resolve ambiguous relationships.

\- Use `@id`, `@unique`, `@@unique`, `@index`, `@@index`, `@default`, `@updatedAt`, and `@map` / `@@map` where appropriate.

\- Use appropriate `onDelete` and `onUpdate` behavior for each relationship.

\- Avoid excessive use of nullable fields, generic key-value structures, polymorphic relationships without integrity guarantees, and duplicated derived data.

\- Keep monetary values, external identifiers, timestamps, and status fields consistent throughout the schema.

\- Use transactions and application-level safeguards where Prisma schema declarations alone cannot enforce a business rule.



\## Implementation Workflow



1\. Inspect the existing Prisma schema, database provider, package versions, migrations, backend models, API usage, and current data.

2\. Identify missing entities, incorrect relationships, duplicated data, integrity problems, and performance risks.

3\. Produce a concise entity relationship overview and explain the major modeling decisions.

4\. Design or refactor the Prisma schema to meet the complete application requirements.

5\. Generate valid Prisma migrations without destroying or resetting existing production data.

6\. Run Prisma formatting, schema validation, client generation, and available migration checks.

7\. Verify that existing queries, services, API endpoints, authentication, and authorization remain compatible. Update dependent code only when necessary.

8\. Add or update tests for relationships, constraints, transactional behavior, historical preservation, and critical business rules.

9\. Review the final schema for redundant fields, missing indexes, invalid relation definitions, unsafe cascading deletes, and unnecessary complexity.



\## Strict Constraints



\- Do not invent requirements or add entities without a clear business justification.

\- Do not blindly replace the existing schema or recreate the application.

\- Do not reset, drop, or truncate existing databases to make migrations pass.

\- Do not remove existing data or break existing relationships without a documented migration and an explicit, safe migration strategy.

\- Do not assume database-specific features are portable across providers.

\- Do not store passwords in plaintext or expose sensitive payment credentials.

\- Do not use floating-point fields for financial amounts.

\- Do not treat role changes as account deletion and recreation.

\- Do not claim production readiness merely because the schema validates.



\## Expected Deliverables



\- A complete, valid Prisma schema integrated into the existing project.

\- A clear explanation of the principal entities and their relationships.

\- Appropriate indexes, constraints, enums, defaults, and referential actions.

\- Safe, versioned migrations and any necessary data migration steps.

\- Updated generated Prisma Client and compatible application code where required.

\- Validation results, test results, identified limitations, and any remaining production risks.



\*\*Final goal:\*\* Deliver a maintainable, relationally sound Prisma data model that accurately reflects the application's requirements, preserves data integrity, performs efficiently, and can evolve safely as the application grows. Prioritize correctness and simplicity over unnecessary complexity.

