import { createFileRoute } from "@tanstack/react-router";

// Résumé du soir, appelé par la planification de l'hébergeur (vercel.json), qui
// présente `CRON_SECRET`. Sans cette variable, l'adresse refuse tout : la
// planification peut être déployée sans que rien ne parte.
export const Route = createFileRoute("/api/public/hooks/daily-summary")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const secret = process.env["CRON_SECRET"]?.trim() ?? "";
        const { createHash, timingSafeEqual } = await import("node:crypto");
        const digest = (value: string) => createHash("sha256").update(value, "utf8").digest();
        const given = request.headers.get("Authorization") ?? "";
        if (secret.length < 16 || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
          return Response.json({ error: "unauthorized" }, { status: 401 });
        }
        try {
          const { runDailySummaries } = await import("@/lib/daily-summary.server");
          const run = await runDailySummaries();
          return Response.json(
            { success: run.failed === 0, ...run },
            { status: run.failed ? 500 : 200, headers: { "Cache-Control": "no-store" } },
          );
        } catch (error) {
          console.error("[résumé du soir] passage interrompu", error);
          return Response.json({ error: "run_failed" }, { status: 500 });
        }
      },
    },
  },
});
