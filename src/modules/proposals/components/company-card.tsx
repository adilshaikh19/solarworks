import { Input } from "@/components/ui/input";
import type { ProposalConfig } from "../validators";
import type { Draft } from "./types";
import { Card, LABEL } from "./ui";

type Props = {
  draft: Draft;
  createdAt: string;
  setConfig: (patch: Partial<ProposalConfig>) => void;
  setValidUntil: (value: string | null) => void;
};

/** Compact offer validity bar; consumer type and client info are derived from the Lead. */
export function CompanyCard({ draft, createdAt, setValidUntil }: Props) {
  const days = draft.config.consumerType === "LT_DS" ? 10 : 20;
  const autoDate = () => setValidUntil(new Date(new Date(createdAt).getTime() + days * 86_400_000).toISOString().slice(0, 10));

  return (
    <Card title="Offer Validity">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-[200px] flex-1 space-y-1.5 sm:max-w-xs">
          <span className={LABEL}>Valid Until</span>
          <Input
            type="date"
            value={draft.validUntil ?? ""}
            onChange={(e) => setValidUntil(e.target.value || null)}
            className="h-9 border-slate-300 bg-white text-[13px]"
          />
        </div>
        <button type="button" onClick={autoDate} className="pb-2 text-[12px] font-medium text-[#007aff] hover:underline">
          Reset Auto Date ({days}d)
        </button>
      </div>
    </Card>
  );
}
