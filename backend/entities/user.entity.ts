import { Entity, Property } from "@mikro-orm/core";
import BaseEntityProject from "./BaseEntity";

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
}