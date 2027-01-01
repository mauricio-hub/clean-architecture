import type { IdGenerator } from "../../../shared/domain/ports/id-generator.ts";
import { ValidationError } from "../../../shared/domain/errors/domain.error.ts";


const userRoles = ['user', 'admin', 'sales'] as const;
export type UserRole = (typeof userRoles)[number];

export interface CreateUserData {
    name: string;
    email: string;
    role?: UserRole;
}


export class User {

    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly role: UserRole;


    private constructor(user: { id: string, name: string, email: string, role: UserRole }) {
        const { name, email, role } = user

        this.id = user.id;
        this.name = name;
        this.email = email;
        this.role = role

        Object.freeze(this);
    }

    static create(input: CreateUserData, idGenerator: IdGenerator): User {

        const { name, email, role = 'user' } = input

        const cleanName = name.trim();
        const cleanEmail = User.normalizeEmail(email)

        if (!cleanName) {
            throw new ValidationError('Name is required');
        }

        if (!cleanEmail || !cleanEmail.includes('@')) {
            throw new ValidationError('Invalid email address');
        }

        if (!userRoles.includes(role)) {
            throw new ValidationError(`El role ${role} no es valido.`);
        }

        return new User({
            id: idGenerator.generate(),
            name: cleanName,
            email: cleanEmail,
            role: role,
        });

    }


    static restore(data: Pick<User, 'id' | 'name' | 'email' | 'role'>): User {
        return new User(data);
    }

    static normalizeEmail(email: string) {
        return email.trim().toLocaleLowerCase();
    }
}
