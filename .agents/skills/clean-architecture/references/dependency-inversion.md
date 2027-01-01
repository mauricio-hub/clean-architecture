# Dependency inversion

Start with the operations the use case actually calls. Reuse the existing domain interface if sufficient. Add a narrow operation only when the requested behavior needs it.

Example for a product lookup, shown together for clarity. Put the interface in domain, the use case in application and the adapter in infrastructure. Product and NotFoundError are domain imports.

```ts
export interface ProductRepository {
  findById(id: string): Promise<Product | undefined>
}

export class FindProductUseCase {
  private readonly repository: ProductRepository

  constructor(repository: ProductRepository) {
    this.repository = repository
  }

  async execute(id: string): Promise<Product> {
    const product = await this.repository.findById(id)
    if (!product) throw new NotFoundError('Product not found')
    return product
  }
}

export class InMemoryProductRepository implements ProductRepository {
  private readonly products = new Map<string, Product>()

  constructor(seed: Product[] = []) {
    for (const product of seed) this.products.set(product.id, product)
  }

  async findById(id: string): Promise<Product | undefined> {
    return this.products.get(id)
  }
}
```

Never default the use-case constructor to a concrete adapter. For database storage, inject the client into a new adapter, map records to entities and preserve missing-result semantics. Rehydrate stored identities without generating new IDs. Change only wiring and adapter-specific tests when the contract stays the same. Verify both implementations against the same observable contract.

Apply the same principle to ID generation. Inject IdGenerator, pass it to the creation factory and supply UuidAdapter in composition or a deterministic generator in tests.

## Frontend without a composition file

A function parameter can provide the same boundary as a constructor. For example, inside application use `const makeListProducts = (repo: ProductRepository) => () => repo.findAll()` with a listing contract that defines findAll. At the existing feature entry point, pass the HTTP adapter to this factory and supply the resulting action to the view. Tests can pass an in-memory implementation. If a parent already supplies the action, consume it directly. Keep request-specific state isolated during server rendering.
