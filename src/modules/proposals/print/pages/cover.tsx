import { fmt } from "../fmt";
import type { Model } from "../model";

export function CoverPage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyAddress, companyGstin, clientName, relativeName, relationType, clientPhone, clientEmail, clientAddress, clientCityState, proposalDateStr, projectRefNo, companyOwners, capacityStr, year1Savings, netEffectiveCost, companyPan, roiPct, paybackYears, validUntilStr, getCategoryLabel, isCommercialCategory } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key="cover-p1">
      <div className="page" id={`page${pageNumber}`} style={{position:'relative',width:'892px',height:'1262px',background:'#fff'}}>
        <img src="/proposal/hero.png" alt="Cover Art" style={{position:'absolute',top:0,left:0,width:'892px',height:'1262px',objectFit:'cover',zIndex:0,pointerEvents:'none'}} />
        
        {/* Brand Logo in Top Right */}
        <div style={{position:'absolute',top:'45px',right:'60px',zIndex:10}}>
          <img
            src={brandLogoSrc}
            alt={brandLogoAlt}
            style={{height:'70px',width:'auto',maxWidth:'220px',objectFit:'contain'}}
          />
        </div>

        {/* Project Reference Number, Date & Validity Badge in Top Left */}
        <div style={{position:'absolute',top:'48px',left:'75px',zIndex:10}}>
          <div style={{fontSize:'12px',fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'0.5px'}}>
            Ref No: <span style={{color:'#0f172a',fontFamily:"'Geist Mono', monospace",fontWeight:800}}>{projectRefNo}</span>
          </div>
          <div style={{fontSize:'11.5px',color:'#64748b',fontWeight:600,marginTop:'2px'}}>
            Date: <span style={{color:'#0f172a'}}>{proposalDateStr}</span>
          </div>
          <div style={{fontSize:'11.5px',color:'#64748b',fontWeight:700,marginTop:'2px'}}>
            PROPOSAL VALID UNTIL: <span style={{color:'#0f172a'}}>{validUntilStr}</span>
          </div>
        </div>

        {/* Proposal Titles */}
        <p className="ft00" style={{position:'absolute',top:'115px',left:'75px',whiteSpace:'nowrap',fontSize:'17px'}}>
          <b>PROPOSAL FOR A</b>
        </p>
        <p className="ft04" style={{position:'absolute',top:'140px',left:'75px',whiteSpace:'nowrap',fontSize:'46px',lineHeight:'50px'}}>
          <b>{capacityStr}</b>
        </p>
        <p className="ft05" style={{position:'absolute',top:'195px',left:'75px',whiteSpace:'nowrap',fontSize:'34px',lineHeight:'38px'}}>
          <b>SOLAR PV SYSTEM</b>
        </p>
        <p className="ft06" style={{position:'absolute',top:'238px',left:'75px',whiteSpace:'nowrap',fontSize:'38px',lineHeight:'42px'}}>
          <b>{isCommercialCategory ? "COMMERCIAL" : "RESIDENTIAL"}</b>
        </p>

        {/* Investment Summary below system titles */}
        <div style={{position:'absolute',top:'295px',left:'75px',zIndex:10}}>
          <div style={{fontSize:'14px',fontWeight:800,color:'#2e8fd2',letterSpacing:'0.5px'}}>
            INVESTMENT SUMMARY
          </div>
          <div style={{fontSize:'13px',fontWeight:700,color:'#0f172a',marginTop:'6px',lineHeight:'22px'}}>
            <div>ESTIMATED SAVINGS (YEAR 1):&nbsp;&nbsp;₹{fmt(year1Savings)}</div>
            <div>RETURN ON INVESTMENT:&nbsp;&nbsp;{netEffectiveCost > 0 ? ((year1Savings / netEffectiveCost) * 100).toFixed(2) : roiPct}%</div>
            <div>PAYBACK PERIOD:&nbsp;&nbsp;{netEffectiveCost > 0 && year1Savings > 0 ? (netEffectiveCost / year1Savings).toFixed(2) : paybackYears} years</div>
          </div>
        </div>

        {/* PREPARED BY (Company Information at bottom) */}
        <div style={{position:'absolute',top:'840px',left:'75px',width:'480px',zIndex:10}}>
          <p className="ft08" style={{margin:'0 0 4px 0',fontSize:'14px',color:'#2e8fd2',fontWeight:800,letterSpacing:'0.5px'}}>
            <b>PREPARED BY:</b>
          </p>
          <div style={{fontSize:'20px',fontWeight:800,color:'#000',lineHeight:'24px',marginBottom:'3px'}}>
            {companyName}
          </div>
          <div style={{fontSize:'13px',fontWeight:700,color:'#0f172a',marginBottom:'2px'}}>
            Owners: <span style={{color:'#1e293b'}}>{companyOwners}</span>
          </div>
          <div style={{fontSize:'12.5px',color:'#334155',lineHeight:'18px'}}>
            <b>Phone:</b> {companyPhone}
          </div>
          <div style={{fontSize:'12px',color:'#475569',marginTop:'1px'}}>
            {companyEmail}
          </div>
          <div style={{fontSize:'12px',color:'#334155',marginTop:'1px'}}>
            {companyAddress}
          </div>
          <div style={{fontSize:'12.5px',fontWeight:800,color:'#0284c7',marginTop:'2px'}}>
            GSTIN: {companyGstin}{companyPan && companyPan !== "-" ? ` | PAN: ${companyPan}` : ""}
          </div>
        </div>

        {/* PREPARED FOR (Client Information at bottom) */}
        <div style={{position:'absolute',top:'1035px',left:'75px',width:'480px',zIndex:10}}>
          <p className="ft08" style={{margin:'0 0 4px 0',fontSize:'14px',color:'#2e8fd2',fontWeight:800,letterSpacing:'0.5px'}}>
            <b>PREPARED FOR:</b>
          </p>
          <div style={{fontSize:'26px',fontWeight:700,color:'#000',lineHeight:'32px',marginBottom:'4px',display:'flex',alignItems:'baseline',flexWrap:'wrap',gap:'6px'}}>
            <span>{clientName}</span>
            {relativeName && (
              <span style={{fontSize:'16px',fontWeight:600,color:'#475569'}}>
                ({relationType} {relativeName})
              </span>
            )}
          </div>
          <div style={{fontSize:'14px',fontWeight:600,color:'#334155',lineHeight:'20px'}}>
            {clientAddress}{clientAddress && clientCityState ? ', ' : ''}{clientCityState}
          </div>
          <div style={{fontSize:'13px',color:'#475569',marginTop:'3px'}}>
            <b>Phone:</b> {clientPhone} {clientEmail ? `| Email: ${clientEmail}` : ''}
          </div>
          <div style={{fontSize:'13px',color:'#0f172a',fontWeight:700,marginTop:'3px'}}>
            <b>Category:</b> {getCategoryLabel()}
          </div>
        </div>
      </div>
    </div>
  );
}
