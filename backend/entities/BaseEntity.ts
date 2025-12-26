
import { BaseEntity, PrimaryKey, Property } from '@mikro-orm/core';

abstract class BaseEntityProject extends BaseEntity {

    @PrimaryKey()
    id!: number;

    @Property()
    createdAt = new Date();

    @Property({ onUpdate: () => new Date() })
    updatedAt = new Date();

}

export default BaseEntityProject;
