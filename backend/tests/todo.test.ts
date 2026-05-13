import { api, loginUser, promoteToAdmin, registerUser } from "./test-utils";

const createTask = async (token: string, name: string, done = false) => {
  return api()
    .post("/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({ name, description: `${name} description`, done });
};

const localDateString = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

describe("Todo routes", () => {
  it("returns only own tasks for USER and all tasks for ADMIN", async () => {
    const user1 = await registerUser("u1@test.com");
    const user2 = await registerUser("u2@test.com");

    const access1 = user1.body.accessToken;
    const access2 = user2.body.accessToken;

    await createTask(access1, "u1 task 1");
    await createTask(access1, "u1 task 2");
    await createTask(access2, "u2 task 1");

    const user1Tasks = await api()
      .get("/todos?page=1&limit=10")
      .set("Authorization", `Bearer ${access1}`);
    expect(user1Tasks.status).toBe(200);
    expect(user1Tasks.body.data).toHaveLength(2);
    expect(user1Tasks.body.data.find((t) => t.name === "u2 task 1")).toBeFalsy();

    await promoteToAdmin("u1@test.com");
    const adminLogin = await loginUser("u1@test.com");
    const adminToken = adminLogin.body.accessToken;

    const adminTasks = await api()
      .get("/todos?page=1&limit=10")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminTasks.status).toBe(200);
    expect(adminTasks.body.data).toHaveLength(3);
    expect(adminTasks.body.data[0].user).toBeDefined();
  });

  it("supports pagination and filtering", async () => {
    const user = await registerUser("filter@test.com");
    const token = user.body.accessToken;

    await createTask(token, "Report draft", false);
    await createTask(token, "Report final", true);
    await createTask(token, "Shopping list", false);

    const search = await api()
      .get("/todos?page=1&limit=10&search=report")
      .set("Authorization", `Bearer ${token}`);
    expect(search.status).toBe(200);
    expect(search.body.data).toHaveLength(2);

    const completed = await api()
      .get("/todos?page=1&limit=10&completed=true")
      .set("Authorization", `Bearer ${token}`);
    expect(completed.status).toBe(200);
    expect(completed.body.data).toHaveLength(1);
    expect(completed.body.data[0].done).toBe(true);

    const date = localDateString();
    const byDate = await api()
      .get(`/todos?page=1&limit=10&date=${date}`)
      .set("Authorization", `Bearer ${token}`);
    expect(byDate.status).toBe(200);
    expect(byDate.body.data.length).toBeGreaterThan(0);

    for (let i = 0; i < 12; i += 1) {
      await createTask(token, `bulk-${i}`);
    }

    const paged = await api()
      .get("/todos?page=2&limit=5")
      .set("Authorization", `Bearer ${token}`);
    expect(paged.status).toBe(200);
    expect(paged.body.data).toHaveLength(5);
    expect(paged.body.meta.page).toBe(2);
  });
});
