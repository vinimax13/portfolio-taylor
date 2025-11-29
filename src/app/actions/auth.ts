"use server";

import { logout as logoutLib } from "@/lib/auth";

export async function logout() {
    await logoutLib();
}
