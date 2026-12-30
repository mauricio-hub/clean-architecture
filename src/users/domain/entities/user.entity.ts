import { ValidationError } from "../../../shared/domain/errors/domain.error.ts";


export class User {


    readonly name: string;
    readonly email: string;

    private constructor(name: string, email: string) {
        this.name = name;
        this.email = email;

        Object.freeze(this);
    }

    static create(name: string, email: string): User {
        const cleanName = name.trim();
        const cleanEmail = User.normalizeEmail(email)

        if (!cleanName) {
            throw new ValidationError('Name is required');
        }

        if (!cleanEmail || !cleanEmail.includes('@')) {
            throw new ValidationError('Invalid email address');
        }

        return new User(cleanName, cleanEmail);

    }


    static normalizeEmail(email:string){
        return email.trim().toLocaleLowerCase();
    }
}