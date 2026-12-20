import { json } from "@/lib/api";
import { currentUser, publicUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await currentUser(req);
  return json({ user: user ? publicUser(user) : null });
}
