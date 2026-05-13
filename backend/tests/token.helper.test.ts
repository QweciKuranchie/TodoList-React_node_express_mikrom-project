import {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashRefreshToken,
} from "../helpers/token.helper";

describe("token.helper", () => {
  it("signs and verifies access tokens", () => {
    const token = signAccessToken({ userId: 1, email: "unit@test.com" });
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(1);
    expect(decoded.email).toBe("unit@test.com");
    expect(decoded.tokenType).toBe("access");
  });

  it("signs and verifies refresh tokens", () => {
    const token = signRefreshToken({ userId: 2, email: "unit2@test.com" });
    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe(2);
    expect(decoded.email).toBe("unit2@test.com");
    expect(decoded.tokenType).toBe("refresh");
  });

  it("hashes refresh tokens deterministically", () => {
    const raw = "sample-refresh-token";
    expect(hashRefreshToken(raw)).toBe(hashRefreshToken(raw));
  });
});
