import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

export const Route = createFileRoute("/api/public/webhooks/paystack")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secretKey = process.env["PAYSTACK_SECRET_KEY"];
        if (!secretKey) return new Response("Not configured", { status: 500 });

        const body = await request.text();
        const signature = request.headers.get("x-paystack-signature") ?? "";
        const expected = createHmac("sha512", secretKey).update(body).digest("hex");
        const sig = Buffer.from(signature);
        const exp = Buffer.from(expected);
        if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) {
          console.error("[paystack] invalid webhook signature");
          return new Response("Unauthorized", { status: 401 });
        }

        let event: any;
        try {
          event = JSON.parse(body);
        } catch {
          return new Response("Bad request", { status: 400 });
        }

        const reference: string | undefined = event?.data?.reference;
        if (!reference) return new Response("OK", { status: 200 });

        if (event.event !== "charge.success") {
          if (event.event === "charge.failed" || event.event === "charge.abandoned") {
            const { markPaystackPaymentFailed } = await import(
              "@/lib/paystack-activate.server"
            );
            await markPaystackPaymentFailed(
              reference,
              event.event === "charge.failed" ? "failed" : "abandoned",
            );
          }
          return new Response("OK", { status: 200 });
        }

        const { activatePaystackPayment } = await import(
          "@/lib/paystack-activate.server"
        );
        const result = await activatePaystackPayment(reference, {
          id: event.data?.id,
          channel: event.data?.channel ?? null,
          metadata: event.data?.metadata ?? null,
          amount: typeof event.data?.amount === "number" ? event.data.amount : null,
          currency: event.data?.currency ?? null,
        });

        if (result === "not_found") {
          console.error("[paystack] payment not found", reference);
          return new Response("Not found", { status: 404 });
        }
        if (result === "unauthorized") {
          return new Response("Not configured", { status: 500 });
        }

        // Email « votre page est en ligne » (best-effort, jamais bloquant)
        const meta = event.data?.metadata ?? {};
        // Le courriel suit l'état réel de l'événement, pas les métadonnées
        // Paystack : un achat Premium sans publication n'envoie rien.
        if (result === "activated" && meta?.payment_type === "publication" && meta?.event_id) {
          try {
            const { db, schema } = await import("@/db/index.server");
            const { eq } = await import("drizzle-orm");
            const [ev] = await db
              .select({ isPublished: schema.events.isPublished })
              .from(schema.events)
              .where(eq(schema.events.id, String(meta.event_id)))
              .limit(1);
            const { triggerAutomationForWedding } = await import(
              "@/lib/email-automation.server"
            );
            if (ev?.isPublished) await triggerAutomationForWedding("published_success", meta.event_id);
          } catch (e) {
            console.error("[paystack] published_success email failed", e);
          }
        }


        return new Response("OK", { status: 200 });
      },
    },
  },
});
