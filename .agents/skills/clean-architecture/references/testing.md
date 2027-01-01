# Verify behavior

For deterministic changes first observe a failing test for the requested rule, implement the smallest passing behavior and refactor while green. For refactors pin current behavior before moving code.

| Boundary | Exercise through its public interface |
| --- | --- |
| Entity | Valid creation, normalization, invalid input and requested transitions without HTTP |
| Use case | Inject a fresh repository and deterministic ID generator as needed. Assert results, errors and persisted effects, including no write on conflict |
| Adapter | Test save/read, missing values and list behavior independently of controllers. Reuse contract cases across adapters |
| HTTP | Build a fresh app per scenario. Check status, response body and effects across requests in that app |
| Frontend UI | Exercise user actions and applicable loading, empty, success and failure states with an injected fake. Verify visible results and emitted actions |
| Frontend adapter | Stub the transport or storage boundary and verify mapping, missing values and errors independently of rendering |

For frontend-only changes use the package’s existing test and build tools. Check framework route discovery and import aliases when adding files. Skip server checks outside the affected scope.

In the reference API verify applicable ValidationError (400), NotFoundError (404) and ConflictError (409) mappings. For affected JSON routes cover malformed input, unsupported media and payload limits as applicable. Verify unexpected errors do not expose internals.

Run focused tests such as `npm test -- tests/products`, then `npm test` and `npx tsc --noEmit` in the reference project while its typecheck script is a placeholder. Use the host's equivalent commands elsewhere. Inspect import direction separately because type checking alone permits architectural violations.
