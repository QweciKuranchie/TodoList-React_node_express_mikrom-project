import jwt from "jsonwebtoken";
import crypto from "node:crypto";

export const ACCESS_TOKEN_EXPIRES_IN = "15m";
export const REFRESH_TOKEN_EXPIRES_IN = "7d";

const ACCESS_TOKEN_SECRET =
  process.env.ACCESS_TOKEN_SECRET ?? "access_secretkeyappearshere";
const REFRESH_TOKEN_SECRET =
  process.env.REFRESH_TOKEN_SECRET ?? "refresh_secretkeyappearshere";

export type AccessTokenPayload = {
  userId: number;
  email: string;
  tokenType: "access";
};

export type RefreshTokenPayload = {
  userId: number;
  email: string;
  tokenType: "refresh";
};

export const signAccessToken = (payload: Omit<AccessTokenPayload, "tokenType">) =>
  jwt.sign({ ...payload, tokenType: "access" }, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });

export const signRefreshToken = (
  payload: Omit<RefreshTokenPayload, "tokenType">
) =>
  jwt.sign({ ...payload, tokenType: "refresh" }, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
  });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, ACCESS_TOKEN_SECRET) as AccessTokenPayload;

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, REFRESH_TOKEN_SECRET) as RefreshTokenPayload;

export const hashRefreshToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const hashResetToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const getRefreshTokenExpiry = () => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  return expiresAt;
};
