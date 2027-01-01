# Review existing code

Identify the package, folder rules and requested surface. Trace each operation from the view or request through the relevant boundaries. Follow [dependency direction](dependency-rule.md) through aliases. Mark checks satisfied, failed, unverified or not applicable.

## Domain
- [ ] Factories and transitions preserve invariants even without HTTP validation.
- [ ] Contracts use domain types and expose only required persistence behavior.
- [ ] Entities and ports are independent of frameworks, transport and storage.

## Application
- [ ] Each use case coordinates a single action.
- [ ] Actions receive inward-owned contracts via constructors or functions without concrete defaults.
- [ ] Rejection paths avoid unintended writes. Async persistence is awaited.
- [ ] Inputs, results and errors are independent of HTTP and ORM types.

## Infrastructure
- [ ] Each repository explicitly implements its contract and encapsulates mapping.
- [ ] Missing records, identity, uniqueness and ordering match the agreed semantics.
- [ ] Another adapter can be substituted without changing application logic.

## Presentation
### Frontend
- [ ] Views and UI state handlers delegate business rules and keep lifecycle concerns outside inner layers.
- [ ] API and browser storage adapters isolate external formats and SDKs.
- [ ] Relevant loading, empty, error and success states are handled.

### Backend
- [ ] Schemas validate transport input and controllers delegate business decisions.
- [ ] Routes apply middleware in the right order and expose only intended fields.
- [ ] Errors map centrally to the expected response without leaking internals.

## Integration
- [ ] Dependencies are supplied at the correct lifetime. Absence of a dedicated composition file is not a finding.
- [ ] Files follow the target package’s folder rules without duplicated feature trees or displaced framework routes.
- [ ] No cycles, reversed imports or shortcuts through shared modules.
- [ ] Naming, file placement and tests match local conventions.
- [ ] Tests cover affected boundaries and no unnecessary abstractions were introduced.

## Report

List confirmed findings by severity. Use high for demonstrated data loss or broken critical behavior, medium for a broken boundary or observable contract mismatch, low for maintenance issues. For each give file:line, violated rule, evidence, impact, smallest correction and a verification case.

Example: Medium — src/products/application/use-cases/find-product.use-case.ts:8 — DIP. The constructor defaults to InMemoryProductRepository, creating isolated state. Require ProductRepository and inject the shared instance in createApp. Verify that a newly created product can be retrieved.

Use real locations in the review. Separate unresolved questions and unrun tests from findings. If no issues are found, state what was checked and remaining coverage gaps.
