# Generate a module or extend a feature

Identify the requested operations, inputs, invariants, outputs and failure behavior. Inspect existing contracts before adding files. For a feature inside an existing module, extend the smallest relevant path. For an entity-only request, stop after the entity and its tests.

## Frontend example: product list

1. Follow the existing screen and feature layout. If listing already exists, reuse its action and add only the requested UI.
2. For a new data flow, define the required product shape and a listing port. Implement it with the existing HTTP client in infrastructure. Map API fields to domain values there. Do not generate an Express endpoint or assume a new server contract.
3. Inject the port into a ListProducts action or function. Supply the action through the existing route setup, feature factory, props or provider. Preserve its intended lifetime across renders.
4. Let the host's hook, composable or view model invoke the action and expose loading, error, empty and populated states. Keep rendering and event handling in the view. Test with a fake port and the host's UI tools.
5. For full-stack work verify the actual payload and error mapping across packages. Do not import server implementations into browser code.

## Backend example: create, find and list products

Assume the requested example requires a unique SKU. Do not infer uniqueness or extra CRUD endpoints for other features.

1. Define CreateProductData and Product.create(input, idGenerator). Protect construction, validate business rules and expose the normalized SKU consistently.
2. Define ProductRepository with async save(Product) returning void, findBySku and findById returning Product or undefined, and findAll returning Product[]. Omit unused operations.
3. Implement InMemoryProductRepository with per-instance storage keyed by ID. Use the same SKU semantics as the entity. Return a fresh list so callers cannot mutate the collection.
4. Inject the repository and ID port into CreateProductUseCase. Create the entity, check its SKU, throw ConflictError on a duplicate, await save and return the product. For concurrent persistent writes enforce uniqueness in storage and translate conflicts in the adapter.
5. Inject only the repository into FindProductUseCase and ListProductsUseCase. Convert a missing lookup to NotFoundError and return an empty list for an empty collection.
6. For HTTP, define CreateProductSchema and one controller per action. Call execute from handle and map the result to the public response. Keep transport types outside application.
7. Inject controllers into createProductRoutes. Following the payments example, apply requireJson, json({ limit: '64kb' }) and validateBody(CreateProductSchema) before POST /. Return 201 on creation and 200 for GET / and GET /:id. Match existing method handling and Allow headers. Use the central error handler.
8. Use the existing entry point, module factory or framework registration. Share one in-memory repository across the three actions within the app, construct controllers and mount /products once. This backend uses createApp in src/app.composition.ts as one example. Do not create that file by convention.
9. Verify creation followed by lookup and listing in the same app, plus rejection without a write. Follow the [testing guide](testing.md).

For an additional action such as cancelling a payment, locate the entity transition first. Reuse lookup and persistence operations if their semantics fit. Add only the required use case, transport integration and tests. Do not generate a second payments module.
