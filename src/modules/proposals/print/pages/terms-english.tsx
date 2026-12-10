import { englishClauses, type Clause } from "./terms-english-data";
import type { Model } from "../model";

export function TermsEnglishPage({ m, pageNumber, part = "all" }: { m: Model; pageNumber: number; part?: "all" | "first" | "second" }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin } = m;

  const companyDisplayName = companyName || "Solar Solutions Pvt Ltd";

  const { firstClauses, secondClauses } = englishClauses(companyDisplayName);
  const showFirst = part !== "second";
  const showSecond = part !== "first";

  const renderClause = (clause: Clause) => (
    <div key={clause.n} style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:'4px',padding:'6px 8px'}}>
      <div style={{fontSize:'10px',fontWeight:800,color:'#0f172a',marginBottom:'2px',display:'flex',alignItems:'center',gap:'4px'}}>
        <span style={{background:'#2e8fd2',color:'#fff',width:'14px',height:'14px',borderRadius:'50%',display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:'8.5px',fontWeight:700}}>{clause.n}</span>
        <span>{clause.title}</span>
      </div>
      <div style={{fontSize:'9px',lineHeight:'12.5px',color:'#334155',display:'flex',flexDirection:'column',gap:'1.5px'}}>
        {clause.points.map((pt: string, i: number) => (
          <div key={i}>• {pt}</div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="page-shell" data-page={pageNumber} key={`terms-en-${part}-p${pageNumber}`}>
      <div className="page" id={`page${pageNumber}`} style={{position:'relative',width:'892px',height:'1262px',background:'#fff'}}>
        {/* Left Sidebar Image */}
        <img src="/proposal/sidebar-b.jpg" alt="Sidebar" style={{position:'absolute',bottom:0,left:0,width:'85px',height:'70%',objectFit:'cover',zIndex:0,pointerEvents:'none'}} />

        {/* Standard Page Header */}
        <div style={{position:'absolute',top:0,left:0,width:'892px',height:'110px',pointerEvents:'none',zIndex:10}}>
          <div style={{position:'absolute',top:0,left:'50px',width:'842px',height:'36px',background:'#2e8fd2'}} />
          <div style={{position:'absolute',top:'46px',right:'60px'}}>
            <img
              src={brandLogoSrc}
              alt={brandLogoAlt}
              style={{height:'54px',width:'auto',maxWidth:'160px',objectFit:'contain'}}
            />
          </div>
        </div>

        {/* Page Titles */}
        <p className="ft026" style={{position:'absolute',top:'146px',left:'112px',whiteSpace:'nowrap'}}>
          <b>TERMS &amp;<br/>CONDITIONS{part === "second" ? " (Contd.)" : ""}</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'243px',left:'112px',width:'670px',color:'#475569',fontSize:'13.5px',lineHeight:'18px'}}>
          Solar System Supply, Installation, Commissioning, Subsidy &amp; Net-Metering Support (English Version)
        </p>

        {/* Main Content Container */}
        <div style={{position:'absolute',top:'275px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'8px'}}>

          {showFirst && part === "all" && (
            <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:'4px',padding:'6px 10px',fontSize:'10px',lineHeight:'14px',color:'#1e40af'}}>
              <b>This Agreement shall apply between {companyDisplayName} (“the Company”)</b> and the customer named in the Quotation (“the Customer”). Signing the Quotation, accepting it through WhatsApp/email, or making payment shall be deemed acceptance of these Terms &amp; Conditions.
            </div>
          )}

          {/* Clauses */}
          <div style={{display:'grid',gridTemplateColumns: part === "all" ? 'repeat(2, 1fr)' : '1fr',columnGap:'12px',rowGap:'6px'}}>
            {showFirst && (
              <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                {firstClauses.map(renderClause)}
              </div>
            )}
            {showSecond && (
              <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
                {secondClauses.map(renderClause)}
              </div>
            )}
          </div>

        </div>

        {/* Standard Page Footer */}
        <div style={{position:'absolute',bottom:0,left:0,width:'892px',height:'70px',zIndex:10}}>
          <div style={{position:'absolute',bottom:'16px',left:'95px',right:'100px',textAlign:'center',fontSize:'12px',color:'#334155',lineHeight:'18px'}}>
            <div style={{fontWeight:600}}>
              {companyName} &nbsp;|&nbsp; {companyPhone} &nbsp;|&nbsp; {companyEmail} &nbsp;|&nbsp; {companyWebsite}
            </div>
            <div style={{fontSize:'11px',color:'#64748b',marginTop:'2px'}}>
              {companyAddress} &nbsp;|&nbsp; GSTIN: {companyGstin}
            </div>
          </div>
          <div style={{position:'absolute',bottom:0,right:0,width:'68px',height:'68px',background:'#2e8fd2',display:'flex',alignItems:'center',justifyContent:'center',color:'#ffffff',fontSize:'34px',fontWeight:700,fontFamily:"'Geist', sans-serif"}}>
            {pageNumber}
          </div>
        </div>
      </div>
    </div>
  );
}
