import { revalidateTag } from "next/cache";
import { syncMenu } from "@/lib/onesix/sync";

// Vercel Cron (vercel.json) calls this every 5 minutes with "Authorization: Bearer $CRON_SECRET".
export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    const written = await syncMenu();
    if (written) revalidateTag("menu", "max");
    return Response.json({ written });
  } catch (error) {
    // This log line is the alert: the site keeps showing the last good menu from Sanity.
    console.error("[menu-sync] failed:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
