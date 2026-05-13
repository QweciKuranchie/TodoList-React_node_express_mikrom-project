import { Entity, Enum, Property } from "@mikro-orm/core";
import BaseEntityProject from "./BaseEntity";

export enum UserRole {
    USER = "USER",
    ADMIN = "ADMIN"
}

@Entity()
export class UserEntity extends BaseEntityProject {
    @Property({
        type: String,
        unique: true
    })
    email!: string;

    @Property({
        type: String,
        unique: true
    })
    password!: string;

    @Property({
        type: String,
        nullable: true
    })
    name?: string;

    @Enum({
        items: () => UserRole,
        default: UserRole.USER
    })
    role: UserRole = UserRole.USER;

    @Property({
        type: String,
        nullable: true
    })
    refreshTokenHash?: string | null;

    @Property({
        nullable: true
    })
    refreshTokenExpiresAt?: Date | null;

    @Property({
        type: String,
        nullable: true
    })
    passwordResetTokenHash?: string | null;

    @Property({
        nullable: true
    })
    passwordResetTokenExpiresAt?: Date | null;
}
