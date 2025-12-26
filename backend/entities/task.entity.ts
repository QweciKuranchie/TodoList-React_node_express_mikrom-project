import BaseEntityProject from "./BaseEntity";
import { Entity, ManyToOne, Property } from "@mikro-orm/core";
import { UserEntity } from "./user.entity";

@Entity()
export class TaskEntity extends BaseEntityProject {
    @ManyToOne(() => UserEntity)
    user: UserEntity;
    @Property({
        type: String,
        unique: true
    })
    name!: string

    @Property({
        type:"text"
    })
    description!: string

    @Property({
        type:Boolean,
        default:false
    })
    done:boolean





}


