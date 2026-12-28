# Clean Backend

These rules apply to every addition and change in this backend.

## File placement

Before creating any file or directory, locate the backend root containing
`package.json`, `src/`, and `tests/`. Inspect the target module, its README
files, and the closest existing example. Follow its naming and layout.
Never repeat the repository name inside the root or create a parallel source
or test tree.

Use `src/users/` as the reference for new feature modules. Create only the
directories needed by the change.

| Responsibility | Location |
| --- | --- |
| Entities and business rules | `src/<module>/domain/entities/` |
| Repository interfaces | `src/<module>/domain/repositories/` |
| Use cases | `src/<module>/application/use-cases/` |
| Concrete repositories | `src/<module>/infrastructure/repositories/` |
| Presentation adapters | `src/<module>/presentation/` |
| Shared domain errors | `src/shared/domain/errors/` |

Mirror the path under `src/` in `tests/`, replacing `.ts` with `.test.ts`.
For example, `src/users/infrastructure/repositories/in-memory.user-repository.ts`
maps to `tests/users/infrastructure/repositories/in-memory.user-repository.test.ts`.

## Dependency inversion

Always apply dependency inversion when creating or changing use cases and repositories.

- Reuse the domain repository interface when it covers the use case. Define any
  new contract in the domain using domain types and operations. Keep database
  clients, ORM models, and transport types out of the contract.
- Inject dependencies through the use case constructor using interfaces.
  Never import, instantiate, or default to a concrete repository in a use case.
- Implement the domain interface explicitly in each infrastructure repository.
  Keep persistence details inside the adapter. Inject external clients through
  the adapter constructor when needed.
- Wire concrete adapters to use cases at the application entry point or in
  test setup. Domain and application code must never import infrastructure
  or presentation code.

Follow the existing example. `RegisterUserUseCase` depends on `UserRepository`.
`InMemoryUserRepository` implements `UserRepository`. Replacing the storage
adapter must leave the use case unchanged.

## Verification

Use Node.js 24 or newer, strict TypeScript, explicit `.ts` extensions on
relative imports, and `import type` for type-only dependencies.

Check new paths and import directions before finishing. Test use cases through
injected implementations of the contract and test concrete adapters separately.
Run focused Vitest tests with `npm test -- <filter>`, the suite with `npm test`,
and type checking with `npx tsc --noEmit` while the npm typecheck script is a placeholder.
