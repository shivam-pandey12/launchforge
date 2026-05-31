import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatFirestoreDate } from "@/lib/date";
import type { PaymentRecord } from "@/lib/billing/types";

export function PaymentHistory({ payments }: { payments: PaymentRecord[] }) {
  return (
    <Card className="p-6">
      <Badge variant="soft">Payment history</Badge>
      <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--foreground)]">Recent Razorpay payments</h2>
      {payments.length === 0 ? (
        <p className="mt-4 text-sm leading-6 text-[var(--muted)]">No payments yet. Upgrades will appear here after checkout starts.</p>
      ) : (
        <div className="mt-5 grid gap-3">
          {payments.slice(0, 10).map((payment) => (
            <div key={payment.id} className="rounded-2xl border border-[var(--border)] bg-white/45 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold capitalize text-[var(--foreground)]">{payment.plan} · ₹{payment.amount / 100}</p>
                  <p className="mt-1 break-all text-xs text-[var(--muted)]">{payment.razorpayPaymentId || payment.razorpayOrderId}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={payment.status === "paid" ? "gold" : payment.status === "failed" ? "outline" : "soft"}>{payment.status}</Badge>
                  <span className="text-xs font-semibold text-[var(--muted)]">{formatFirestoreDate(payment.verifiedAt || payment.createdAt, "recently")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
