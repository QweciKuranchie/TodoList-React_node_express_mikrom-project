import { api, loginUser, promoteToAdmin, registerUser } from "./test-utils";

describe("Permission logic", () => {
  it("blocks USER from admin-only endpoints and allows ADMIN", async () => {
    const user = await registerUser("perm-user@test.com");
    const accessToken = user.body.accessToken;

    const userList = await api()
      .get("/user")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(userList.status).toBe(403);

    await promoteToAdmin("perm-user@test.com");
    const adminLogin = await loginUser("perm-user@test.com");
    const adminToken = adminLogin.body.accessToken;

    const adminList = await api()
      .get("/user")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminList.status).toBe(200);
  });

  it("prevents USER from deleting others' tasks but allows ADMIN", async () => {
    const user1 = await registerUser("owner@test.com");
    const user2 = await registerUser("other@test.com");

    const token1 = user1.body.accessToken;
    const token2 = user2.body.accessToken;

    const created = await api()
      .post("/tasks")
      .set("Authorization", `Bearer ${token2}`)
      .send({ name: "other task", description: "should not delete", done: false });
    expect(created.status).toBe(201);

    const taskId = created.body.id;

    const deleteAsUser = await api()
      .delete(`/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token1}`);
    expect(deleteAsUser.status).toBe(404);

    await promoteToAdmin("owner@test.com");
    const adminLogin = await loginUser("owner@test.com");
    const adminToken = adminLogin.body.accessToken;

    const deleteAsAdmin = await api()
      .delete(`/tasks/${taskId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleteAsAdmin.status).toBe(200);
    expect(deleteAsAdmin.body.success).toBe(true);
  });
});
