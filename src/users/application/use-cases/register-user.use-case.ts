// Caso de uso de aplicación: coordina la creación del usuario, la comprobación de duplicados por email y el guardado.
// Hace reutilizable el registro sin conocer HTTP ni el almacenamiento concreto; sin él, esa secuencia se repartiría entre adaptadores.



import { ConflictError } from "../../../shared/domain/errors/domain.error.ts";
import type { IdGenerator } from "../../../shared/domain/ports/id-generator.ts";
import { User, type CreateUserData } from "../../domain/entities/user.entity.ts";
import type { UserRepository } from "../../domain/repositories/user.repository.ts";



export class RegisterUserUseCase {

    private readonly userRepository: UserRepository;
    private readonly idGenerator: IdGenerator;

    constructor(userRepository: UserRepository, idGenerator: IdGenerator) {
        this.userRepository = userRepository;
        this.idGenerator = idGenerator;
    }

    async execute(input: CreateUserData): Promise<User> {
        const user = User.create(input, this.idGenerator);

        if (await this.userRepository.findByEmail(user.email)) {
            throw new ConflictError('El email ya está registrado');
        }

        await this.userRepository.save(user);

        return user;
    }

}
