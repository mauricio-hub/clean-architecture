import { ValidationError } from '../../../shared/domain/errors/domain.error.ts';
import type { IdGenerator } from '../../../shared/domain/ports/id-generator.ts';

export interface CreateProductData {
    name: string;
    description: string;
    stock: number;
    price: number;
    category: string;
    images: readonly string[];
}

export class Product {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly stock: number;
    readonly price: number;
    readonly category: string;
    readonly images: readonly string[];

    private constructor(id: string, data: CreateProductData) {
        this.id = id;
        this.name = data.name;
        this.description = data.description;
        this.stock = data.stock;
        this.price = data.price;
        this.category = data.category;
        this.images = Object.freeze([...data.images]);
        Object.freeze(this);
    }

    static create(input: CreateProductData, idGenerator: IdGenerator): Product {
        const name = input.name.trim();
        const description = input.description.trim();
        const category = input.category.trim();
        const { stock, price, images } = input;

        if (!name || !description || !category) {
            throw new ValidationError('Name, description and category are required');
        }
        if (!Number.isSafeInteger(stock) || stock < 0) {
            throw new ValidationError('Stock must be a non-negative integer');
        }
        if (!Number.isFinite(price) || price <= 0) {
            throw new ValidationError('Price must be positive');
        }
        if (images.some(image => !URL.canParse(image))) {
            throw new ValidationError('Each image must be a valid URL');
        }

        return new Product(idGenerator.generate(), { name, description, stock, price, category, images });
    }

    static restore(data: Pick<Product, 'id' | 'name' | 'description' | 'stock' | 'price' | 'category' | 'images'>): Product {
        return new Product(data.id, data);
    }
}
