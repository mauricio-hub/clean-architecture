# Dependency rule

Inspect source dependencies, including type-only imports, aliases and re-exports. Runtime calls can travel outward through an inward-owned interface.

| Source | Allowed dependencies in this layout |
| --- | --- |
| Domain | Domain types, shared domain errors and ports |
| Application | Domain and internal application types |
| Infrastructure | Inner contracts, domain types, external clients and persistence libraries |
| Presentation | Application, domain types or errors, transport libraries and presentation helpers |
| Existing wiring site (entry point, factory, provider or registration) | Layers needed to connect dependencies within that package |

On the frontend, a view can call a hook that invokes an injected action. Keep framework hooks, reactive stores, DOM types and router objects outside domain and application. Keep fetch, SDKs and browser storage behind adapters for business operations. A framework route that wires dependencies may import adapters for that purpose. Check what it does before flagging the import.

Trace both directions when reviewing a boundary. A controller calling a use case which calls repository.save is valid when the use case imports only the domain contract. Importing InMemoryPaymentRepository even as a type couples application to infrastructure.

Move a Zod-inferred request type out of a use-case signature by defining an inner input type and mapping validated input at the boundary. Map ORM rows inside the repository. Keep Express Request, Response and HTTP status codes in presentation. Check cycles through shared code and barrel exports. Keep concrete construction in composition or test setup.
