import { json } from "@/lib/api";
import { getSettings } from "@/lib/settings";

// Public site settings (bare Settings object). The admin password hash lives
// under a different settings key and is never included here.
export async function GET() {
  return json(await getSettings());
}
