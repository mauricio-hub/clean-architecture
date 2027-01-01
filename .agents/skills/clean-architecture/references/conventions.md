# Folder placement

Use explicit project rules first, then the closest feature in the same package. Identify the feature root, layer equivalents, framework-owned routes, naming, import aliases and test location. Match each new file to a responsibility before creating it. Reuse existing boundaries even when names differ. Keep colocated tests colocated. Never create a parallel tree, repeat a package name or relocate existing code just to match an example.

When no convention exists, use `src/features/<feature>/` for frontend and `src/<module>/` for backend under the target package. Create only needed folders. Both use domain/entities, domain/repositories, application/use-cases and infrastructure/repositories when applicable.

## Frontend example

| Relative to src/features/products | Responsibility |
| --- | --- |
| domain/entities/product.ts | Product rules |
| domain/repositories/product-repository.ts | Product lookup contract |
| application/use-cases/list-products.ts | Framework-independent listing action |
| infrastructure/repositories/http-product-repository.ts | API access and response mapping |
| presentation/pages/ProductsPage.tsx | Screen and interaction flow |
| presentation/components/ProductList.tsx | Render products and emit user actions |
| presentation/hooks/useProducts.ts | UI lifecycle and view state |

These filenames illustrate React. Use the host's equivalents such as Vue composables or Angular components. If the project already uses `features/catalog/ui` and `features/catalog/api`, add views to ui and HTTP adapters to api. Keep framework-required route files in place and delegate to the feature. A visual-only component needs no repository or use case.

## Reference backend

Find the directory containing package.json, src and tests. Work relative to that root. Create only needed directories. Use plural module names, kebab-case files and PascalCase classes.

| Relative to src/products | Export |
| --- | --- |
| domain/entities/product.entity.ts | Product |
| domain/repositories/product.repository.ts | ProductRepository |
| infrastructure/repositories/in-memory.product-repository.ts | InMemoryProductRepository |
| application/use-cases/create-product.use-case.ts | CreateProductUseCase |
| presentation/controllers/create-product.controller.ts | CreateProductController |
| presentation/schemas/create-product.schema.ts | CreateProductSchema |
| presentation/routes/product.routes.ts | createProductRoutes |

Use execute for application actions and handle for controllers. Mirror the source path under tests, replacing .ts with .test.ts. For instance, tests/products/domain/entities/product.entity.test.ts covers Product.

In the reference backend use Node.js 24+, strict TypeScript, NodeNext ESM, explicit .ts relative imports and import type for type-only dependencies. Use explicit fields and constructor assignments for erasableSyntaxOnly. Follow existing formatting. In another backend adapt file extensions, language idioms and runners to its configuration.
