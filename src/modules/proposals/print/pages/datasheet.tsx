import type { Model } from "../model";

type Sheet = Model["datasheets"][number];

/** One page per attached datasheet: images are shown in full, PDFs get a reference line to open separately. */
export function DatasheetPage({ m, sheet, pageNumber }: { m: Model; sheet: Sheet; pageNumber: number }) {
  const src = `/api/proposals/${m.proposalId}/datasheets/${sheet.id}`;
  const isImage = sheet.mime.startsWith("image/");
  return (
    <div className="page-shell" data-page={pageNumber}>
      <div className="page" id={`page${pageNumber}`} style={{ position: "relative", width: "892px", height: "1262px", background: "#fff" }}>
        <div style={{ position: "absolute", top: 0, left: "50px", width: "842px", height: "36px", background: "#2e8fd2" }} />
        <p className="ft026" style={{ position: "absolute", top: "70px", left: "80px", whiteSpace: "nowrap" }}><b>{sheet.componentType.toUpperCase()}</b></p>
        <p style={{ position: "absolute", top: "130px", left: "80px", width: "740px", fontSize: "13px", color: "#475569" }}>{sheet.name}</p>
        {isImage ? (
          <img src={src} alt={sheet.name} style={{ position: "absolute", top: "170px", left: "80px", width: "740px", maxHeight: "1000px", objectFit: "contain" }} />
        ) : (
          <div style={{ position: "absolute", top: "190px", left: "80px", width: "740px", border: "1px dashed #94a3b8", borderRadius: "8px", padding: "32px", fontSize: "14px", color: "#334155" }}>
            The manufacturer datasheet for this component is a PDF and is supplied together with this proposal: <b>{sheet.name}</b>.
          </div>
        )}
      </div>
    </div>
  );
}
