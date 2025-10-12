"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

// In a real app, you'd validate against a database
const MOCK_USER = {
  email: "razi@leaf.io",
  password: "RavenClaw",
};

export async function login(prevState: unknown, formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      message: "Invalid form data",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const { email, password } = parsed.data;

  if (email === MOCK_USER.email && password === MOCK_USER.password) {
    const cookieStore = await cookies();
    cookieStore.set("authed", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });
    return redirect("/dashboard");
  } else {
    return {
      message: "Invalid email or password",
      errors: null,
    };
  }
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("authed");
  redirect("/");
}
