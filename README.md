# Clean Architecture practice with TypeScript

This repository pairs a working Express API with a [Clean Architecture skill](.agents/skills/clean-architecture/SKILL.md) for coding agents. Use the API to practice separating business rules from HTTP and SQLite. Use the skill to practice turning those design decisions into instructions an agent can follow and you can verify.

Start with one question. **Where should the application reject negative stock so the rule still applies if we replace Express with a CLI?**

## Run the example

Use Node.js 24 or newer and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/) to see the welcome message. Set `PORT` to change the port. The first startup creates `data/users.sqlite`. Users, payments and products share this database.

In another terminal, open the Node.js REPL with `node` and paste the following example.

```js
const url = 'http://localhost:3000/products'
const book = {
  name: 'Book', description: 'Paperback', stock: 0,
  price: 9.99, category: 'Books', images: []
}
const create = product => fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(product)
})

console.log((await create({ ...book, stock: -1 })).status) // 400
const response = await create(book)
console.log(response.status) // 201
const saved = await response.json()
console.log(await (await fetch(url + '/' + saved.id)).json())
```

The valid book stays in SQLite across restarts. The [HTTP test](tests/products/presentation/routes/product.routes.test.ts) runs the same experiment with an isolated database and checks that the rejected request leaves the list empty.

## Follow a product through the layers

| Layer | Responsibility in `POST /products` |
| --- | --- |
| Presentation | The [route](src/products/presentation/routes/product.routes.ts) checks the request using a [Zod schema](src/products/presentation/schemas/create-product.schema.ts). The [controller](src/products/presentation/controllers/create-product.controller.ts) calls the use case. |
| Application | [CreateProductUseCase](src/products/application/use-cases/create-product.use-case.ts) asks the entity to create a product, waits for the repository to save it and returns it. |
| Domain | [Product.create](src/products/domain/entities/product.entity.ts) requires stock to be a non-negative safe integer. It also checks the price, text fields and image URLs. |
| Infrastructure | [SqliteProductRepository](src/products/infrastructure/repositories/sqlite.product-repository.ts) implements the [ProductRepository](src/products/domain/repositories/product.repository.ts) contract and handles persistence. |

The schema accepts `-1` as a number. The entity rejects it before the use case reaches `save`. A CLI calling the same use case would inherit the rule automatically.

### Dependency inversion

The diagram shows **source dependencies**. At runtime the use case calls the repository, yet the domain owns the interface that both the use case and the adapters import.

```mermaid
flowchart LR
    Controller[CreateProductController] --> UseCase[CreateProductUseCase]
    UseCase --> Product
    UseCase --> Repository[ProductRepository]
    SQLite[SqliteProductRepository] --> Repository
    Memory[InMemoryProductRepository] --> Repository
    UseCase --> IDs[IdGenerator]
    UUID[UuidAdapter] --> IDs
```

Compare the [product composition](src/products/products.composition.ts) with the [use case test](tests/products/application/use-cases/create-product.use-case.test.ts). Look at the arguments passed to the constructor. The same use case can run with SQLite or an [in-memory repository](src/products/infrastructure/repositories/in-memory.product-repository.ts).

### Where the modules meet

[main.ts](src/main.ts) starts the server. [app.composition.ts](src/app.composition.ts) manages the database connection and mounts the routers. Each module's composition function builds its repository, use cases and controllers.

| Module | Create | Find | List |
| --- | --- | --- | --- |
| [Users](src/users/users.composition.ts) | `POST /users` | `GET /users/:email` | — |
| [Payments](src/payments/payments.composition.ts) | `POST /payments` | `GET /payments/:id` | `GET /payments` |
| [Products](src/products/products.composition.ts) | `POST /products` | `GET /products/:id` | `GET /products` |

## Build and practice with the skill

The repository includes the source of the `clean-architecture` skill. To build a similar skill for another project, start with one working feature and extract the decisions you want an agent to repeat.

1. **Define when to use it.** Read the name and description in [SKILL.md](.agents/skills/clean-architecture/SKILL.md). The instructions below that metadata guide the agent through inspecting the project and choosing a workflow.
2. **Document the boundaries.** Pair [layer responsibilities](.agents/skills/clean-architecture/references/architecture.md) with [allowed imports](.agents/skills/clean-architecture/references/dependency-rule.md). Give each rule a concrete example from the feature.
3. **Describe a repeatable change.** The [module guide](.agents/skills/clean-architecture/references/module-generation.md) and [dependency inversion guide](.agents/skills/clean-architecture/references/dependency-inversion.md) show how to connect new code. Check examples against the actual domain. The guide's SKU exercise is hypothetical. The current product entity has no SKU.
4. **Make the result verifiable.** Use the [review checklist](.agents/skills/clean-architecture/references/review-checklist.md) and [testing guide](.agents/skills/clean-architecture/references/testing.md) to evaluate the agent's output.

### Practice exercise

Open the repository in Codex and try this prompt with the project skill.

> Use $clean-architecture to trace POST /products. Explain where fractional stock is rejected and how to prove that nothing was saved. Cite the relevant files. Do not edit anything.

Check the answer against `Product.create`. Then change the REPL example to submit `stock: 1.5`. Expect HTTP 400. As a second exercise, add a regression test that checks both the response and the unchanged product list. If the agent misses a boundary, refine the relevant skill reference and repeat the exercise in a fresh session.

## Verify your changes

```sh
npm test -- tests/products
npm test
npx tsc --noEmit
```

The first command runs the product tests. The second runs the full Vitest suite. Use the last command for strict TypeScript checks while `npm run typecheck` remains a placeholder.
