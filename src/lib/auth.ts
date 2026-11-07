"use server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { redirect } from "next/navigation";

const COOKIE_NAME = "inventario-mn";
const REFRESH_COOKIE_NAME = "inventario-mn-refresh";
export async function setToken(token: string, refreshToken: string) {
    const cookieStore = await cookies();
  
    const decodedToken = jwt.decode(token) as { exp?: number };
    const decodedRefreshToken = jwt.decode(refreshToken) as { exp?: number };
  
    const expiresIn = decodedToken?.exp
      ? decodedToken.exp - Math.floor(Date.now() / 1000)
      : 60 * 15;
    const maxAge = expiresIn;

    const refreshExpiresIn = decodedRefreshToken?.exp
      ? decodedRefreshToken.exp - Math.floor(Date.now() / 1000)
      : 60 * 15;
    const refreshMaxAge = refreshExpiresIn;
  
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
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if(!token){
      redirect("/auth/login");
    }
    cookieStore.delete(REFRESH_COOKIE_NAME);
    cookieStore.delete(COOKIE_NAME);
  }

  export async function getSessionTime(): Promise<number> {
    const token = await getToken();
    if (!token) return 0;
    const decodedToken = jwt.decode(token) as { exp?: number };
    const expiresIn = decodedToken?.exp
      ? decodedToken.exp - Math.floor(Date.now() / 1000)
      : 0;
    return expiresIn;
  }