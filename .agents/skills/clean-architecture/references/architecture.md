# Layer responsibilities

Group by business capability within the existing project layout. The paths below describe responsibilities. In the reference backend, use `users` for registration and email lookup and `payments` for create, find and list operations.

| Location | Decision it owns |
| --- | --- |
| domain/entities | What makes an entity valid, how values are normalized and which state transitions are legal |
| domain/repositories | Which persistence operations the business needs, expressed with domain types |
| application/use-cases | How one action coordinates entities, lookups, conflicts and writes |
| infrastructure/repositories | How to store, retrieve and map records |
| presentation/schemas | Which external payload shapes the endpoint accepts |
| presentation/controllers | How to call the use case and expose allowed output fields |
| presentation/routes | HTTP paths, methods, middleware and response codes |
| presentation/pages, components | UI rendering, navigation and user interactions |
| presentation/hooks, composables or view models | UI state, lifecycle and invoking application actions |
| infrastructure HTTP or storage adapters | Outgoing API calls, browser persistence and mapping external data to domain types |

Keep reusable errors in `shared/domain/errors`, reusable capabilities such as IdGenerator in `shared/domain/ports` and implementations such as UuidAdapter in `shared/infrastructure/adapters`. Keep feature-specific rules local.

Example: a schema checks the request shape. User.create enforces entity rules even when called outside HTTP. RegisterUserUseCase checks the resulting email against UserRepository before saving. The shared HTTP error handler maps ConflictError to 409. A CLI could invoke the same use case without Express.
