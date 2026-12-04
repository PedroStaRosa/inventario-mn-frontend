"use server";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";

const COOKIE_NAME = "inventario-mn";
const REFRESH_COOKIE_NAME = "inventario-mn-refresh";


/** Access JWT sem `exp`: 15 minutos. */
const DEFAULT_ACCESS_MAX_AGE = 60 * 15;
/**
 * Refresh é opaco (não JWT). Sem lifetime vindo da API,
 * use um teto longo o bastante para cobrir a validade do servidor.
 * Ajuste se o backend documentar outro TTL (ex.: 1 dia, 30 dias).
 */
const DEFAULT_REFRESH_MAX_AGE = 60 * 60 * 24 * 7; // 7 dias
function getAccessMaxAge(token: string): number {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  if (decoded?.exp) {
    return Math.max(decoded.exp - Math.floor(Date.now() / 1000), 1);
  }
  return DEFAULT_ACCESS_MAX_AGE;
}


export async function setToken(token: string, refreshToken: string) {
    const cookieStore = await cookies();

    const maxAge = getAccessMaxAge(token);
    const refreshMaxAge = DEFAULT_REFRESH_MAX_AGE;
  
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      maxAge,
      path: "/",
      sameSite: "strict", // Proteção CSRF
      secure: process.env.NODE_ENV === "production",
    });

    cookieStore.set(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      maxAge: refreshMaxAge,
      path: "/",
      sameSite: "strict", // Proteção CSRF
      secure: process.env.NODE_ENV === "production",
    });
  }

  export async function getToken(): Promise<string | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if(!token){
      return null;
    }
    return token;
  }

  export async function getRefreshToken(): Promise<string | null> {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
    if(!refreshToken){
      return null;
    }
    return refreshToken;
  }

  export async function requireToken(): Promise<string> {
    const token = await getToken();
    if (!token) redirect("/auth/login");
    return token;
  }

  export async function deleteToken(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(REFRESH_COOKIE_NAME);
    cookieStore.delete(COOKIE_NAME);
  }

export async function getSessionTime(): Promise<number> {
  const token = await getToken();
  if (!token) return 0;

  const decodedToken = jwt.decode(token) as { exp?: number } | null;
  if (!decodedToken?.exp) return 0;

  return Math.max(decodedToken.exp - Math.floor(Date.now() / 1000), 0);
}
