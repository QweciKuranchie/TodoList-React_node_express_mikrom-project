import { api, registerUser } from "./test-utils";

describe("Auth", () => {
  it("registers, logs in, refreshes, and logs out", async () => {
    const register = await registerUser("auth@test.com");
    expect(register.status).toBe(201);
    expect(register.body.accessToken).toBeDefined();
    expect(register.body.refreshToken).toBeDefined();

    const login = await api()
      .post("/login")
      .send({ email: "auth@test.com", password: "password123" });
    expect(login.status).toBe(200);
    const { accessToken, refreshToken } = login.body;
    expect(accessToken).toBeDefined();
    expect(refreshToken).toBeDefined();

    const me = await api()
      .get("/user/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.email).toBe("auth@test.com");

    const refresh = await api().post("/refresh").send({ refreshToken });
    expect(refresh.status).toBe(200);
    expect(refresh.body.accessToken).toBeDefined();
    expect(refresh.body.refreshToken).toBeDefined();
    expect(refresh.body.refreshToken).not.toBe(refreshToken);

    const logout = await api()
      .post("/logout")
      .send({ refreshToken: refresh.body.refreshToken });
    expect(logout.status).toBe(200);

    const refreshAfterLogout = await api()
      .post("/refresh")
      .send({ refreshToken: refresh.body.refreshToken });
    expect(refreshAfterLogout.status).toBe(401);
  });
});
