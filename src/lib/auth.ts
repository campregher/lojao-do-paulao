import { getServerSession } from "next-auth/next";
import { authConfig } from "@/auth.config";

export { authConfig };

export function getSession() {
  return getServerSession(authConfig);
}

export async function requireAdminSession() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return null;
  }
  return session;
}
