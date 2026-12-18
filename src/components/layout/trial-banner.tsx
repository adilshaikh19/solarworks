import { LicenseLinks } from "./license-links";

/** Strip above the topbar on every dashboard page, for every role, for the whole trial. */
export function TrialBanner({ daysLeft }: { daysLeft: number }) {
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-2 bg-[#1e293b] px-4 py-1.5 text-[12px] text-white">
      <p>
        <span className="font-bold text-[#ff7a59]">Free trial:</span> {daysLeft} {daysLeft === 1 ? "day" : "days"} left. Buy a plan to keep your data and access, or host it yourself for free.
      </p>
      <LicenseLinks size="sm" />
    </div>
  );
}
