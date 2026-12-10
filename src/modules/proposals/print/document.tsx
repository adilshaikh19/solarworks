import type { ReactNode } from "react";
import { PrintButton } from "./print-button";
import type { Model } from "./model";
import { PRINT_CSS } from "./styles";
import { AboutPage } from "./pages/about";
import { AcceptancePage } from "./pages/acceptance";
import { ArchitecturePage } from "./pages/architecture";
import { BankMilestonesPage } from "./pages/bank-milestones";
import { BomPage } from "./pages/bom";
import { CoverPage } from "./pages/cover";
import { DatasheetPage } from "./pages/datasheet";
import { EnergyUsagePage } from "./pages/energy-usage";
import { FinancialOutcomePage } from "./pages/financial-outcome";
import { QuotationPage } from "./pages/quotation";
import { ScopePage } from "./pages/scope";
import { SimulationPage } from "./pages/simulation";
import { TermsEnglishPage } from "./pages/terms-english";
import { TermsHindiPage } from "./pages/terms-hindi";
import { TimelinePage } from "./pages/timeline";

type PageFn = (n: number) => ReactNode;

/** Which pages go in, in order. The compact format drops the long marketing/technical pages. */
function pageList(m: Model): { id: string; render: PageFn }[] {
  const on = (key: keyof Model["sections"]) => m.sections[key] !== false;
  const list: { id: string; show: boolean; render: PageFn }[] = [
    { id: "cover", show: on("showCover"), render: (n) => <CoverPage key="cover" m={m} pageNumber={n} /> },
    { id: "about", show: !m.compact && on("showAbout"), render: (n) => <AboutPage key="about" m={m} pageNumber={n} /> },
    { id: "architecture", show: !m.compact && on("showArchitecture"), render: (n) => <ArchitecturePage key="arch" m={m} pageNumber={n} /> },
    { id: "energy", show: !m.compact && on("showSimulation"), render: (n) => <EnergyUsagePage key="energy" m={m} pageNumber={n} /> },
    { id: "simulation", show: !m.compact && on("showSimulation"), render: (n) => <SimulationPage key="sim" m={m} pageNumber={n} /> },
    { id: "financial", show: !m.compact && on("showSimulation"), render: (n) => <FinancialOutcomePage key="fin" m={m} pageNumber={n} /> },
    { id: "scope", show: !m.compact && on("showScopeOfWork"), render: (n) => <ScopePage key="scope" m={m} pageNumber={n} /> },
    ...m.dynamicBomChunks.map((chunk, i, all) => ({
      id: `bom-${i}`,
      show: !m.compact && on("showBOM"),
      render: (n: number) => <BomPage key={`bom-${i}`} m={m} pageNumber={n} itemsChunk={chunk} chunkIndex={i} totalChunks={all.length} />,
    })),
    { id: "timeline", show: on("showTimeline"), render: (n) => <TimelinePage key="timeline" m={m} pageNumber={n} /> },
    { id: "quotation", show: on("showQuotation"), render: (n) => <QuotationPage key="quotation" m={m} pageNumber={n} /> },
    { id: "bank", show: on("showPaymentTerms"), render: (n) => <BankMilestonesPage key="bank" m={m} pageNumber={n} /> },
    ...(["first", "second"] as const).map((part) => ({
      id: `hi-${part}`, show: on("showHindiTerms"), render: (n: number) => <TermsHindiPage key={`hi-${part}`} m={m} pageNumber={n} part={part} />,
    })),
    ...(["first", "second"] as const).map((part) => ({
      id: `en-${part}`, show: on("showEnglishTerms"), render: (n: number) => <TermsEnglishPage key={`en-${part}`} m={m} pageNumber={n} part={part} />,
    })),
    ...m.datasheets.map((d) => ({ id: `ds-${d.id}`, show: true, render: (n: number) => <DatasheetPage key={d.id} m={m} sheet={d} pageNumber={n} /> })),
    { id: "acceptance", show: on("showAcceptance"), render: (n) => <AcceptancePage key="acceptance" m={m} pageNumber={n} /> },
  ];
  return list.filter((p) => p.show);
}

export function ProposalDocument({ m }: { m: Model }) {
  const pages = pageList(m);
  return (
    <div className="min-h-screen bg-[#e5e5e5] font-sans text-slate-900">
      <div className="sticky top-0 z-50 flex items-center justify-between bg-[#1e293b] px-4 py-2.5 text-white shadow-md print:hidden">
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[#ff7a59]">Solar Power Proposal</span>
          <span className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[12px] font-medium text-slate-200">
            Pages: <strong className="text-white">{pages.length}</strong>
          </span>
          <span className="rounded border border-slate-700/50 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-400">Category: {m.getCategoryLabel()}</span>
        </div>
        <PrintButton pages={pages.length} />
      </div>
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      <div className="proposal-pages">{pages.map((p, i) => p.render(i + 1))}</div>
    </div>
  );
}
