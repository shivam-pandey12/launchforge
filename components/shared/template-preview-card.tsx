import { Badge } from "@/components/ui/badge";

export function TemplatePreviewCard({
  title,
  tone,
  accent
}: {
  title: string;
  tone: string;
  accent: string;
}) {
  return (
    <div className="group overflow-hidden rounded-[1.35rem] border border-[var(--border)] bg-white/58 shadow-[0_18px_60px_rgba(42,33,22,0.07)] transition duration-200 hover:-translate-y-1 hover:bg-white/75">
      <div
        className="m-3 flex aspect-[4/3] flex-col justify-between rounded-[1rem] border border-white/40 p-4"
        style={{
          background:
            accent === "#15130f"
              ? "linear-gradient(135deg, #15130f, #2b2418)"
              : `linear-gradient(135deg, ${accent}, #fff7e6)`
        }}
      >
        <div className="flex items-center justify-between">
          <span className="h-8 w-8 rounded-full border border-white/45 bg-white/35" />
          <span className="h-2 w-16 rounded-full bg-white/55" />
        </div>
        <div>
          <span className="mb-2 block h-2 w-20 rounded-full bg-white/55" />
          <span className="block h-8 w-3/4 rounded-2xl bg-white/70" />
        </div>
      </div>
      <div className="space-y-2 p-4 pt-1">
        <Badge variant="soft">{tone}</Badge>
        <h3 className="font-display text-2xl font-semibold text-[var(--foreground)]">{title}</h3>
      </div>
    </div>
  );
}
