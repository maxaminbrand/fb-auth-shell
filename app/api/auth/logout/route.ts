import { NextResponse } from "next/server";

export async function POST() {
  const res = NextResponse.json({ success: true });

  res.cookies.set("session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // keep consistent with your login cookie
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return res;
}