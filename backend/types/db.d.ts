export type IDatabase = {
  server?: http.Server;
  orm?: MikroORM;
  em?: EntityManager;
  tasks?: EntityRepository<TaskEntity>;
  users?: EntityRepository<UserEntity>;
};
