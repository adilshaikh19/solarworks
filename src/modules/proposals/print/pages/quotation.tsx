import { fmt } from "../fmt";
import { QuotationTable } from "./quotation-table";
import type { Model } from "../model";

export function QuotationPage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, clientName, relativeName, relationType, clientPhone, clientCityState, clientFirmName, clientIndustryType, proposalDateStr, companyOwners, aadhaarNo, panNo, gstNo, rooftopAreaSqFt, loanDetails, capacityStr, sunnyDays, annualSolarUnits, tariffRate, companyPan, isCommercialCategory } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`quotation-p${pageNumber}`}>
      <div className="page" id={`page${pageNumber}`} style={{position:'relative',width:'892px',height:'1262px',background:'#fff'}}>
        {/* Left Sidebar Image */}
        <img src="/proposal/sidebar-a.jpg" alt="Sidebar" style={{position:'absolute',bottom:0,left:0,width:'85px',height:'70%',objectFit:'cover',zIndex:0,pointerEvents:'none'}} />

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
          <b>QUOTATION</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'245px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          Official turnkey EPC investment proposal and financial estimate for your <b>{capacityStr}</b> solar power plant.
        </p>

        {/* Quotation & KYC Details Container */}
        <div style={{position:'absolute',top:'290px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'14px'}}>
          
          {/* Buyer & Seller KYC Details Grid */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(2, 1fr)',gap:'12px',background:'#f8fafc',border:'1px solid #cbd5e1',borderRadius:'8px',padding:'12px 16px',fontSize:'11.5px'}}>
            <div>
              <div style={{fontSize:'10px',fontWeight:800,color:'#2e8fd2',textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:'3px'}}>Seller Information</div>
              <div style={{fontWeight:800,color:'#0f172a',fontSize:'12.5px'}}>{companyName}</div>
              <div style={{color:'#475569',marginTop:'2px'}}>Owners: <b>{companyOwners}</b></div>
              <div style={{color:'#475569'}}>Phone: <b>{companyPhone}</b></div>
              <div style={{color:'#0f172a',fontWeight:700,marginTop:'2px'}}>GSTIN: {companyGstin} | PAN: {companyPan}</div>
            </div>

            <div style={{borderLeft:'1px solid #e2e8f0',paddingLeft:'14px'}}>
              <div style={{fontSize:'10px',fontWeight:800,color:'#16a34a',textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:'3px'}}>Buyer Information</div>
              <div style={{fontWeight:800,color:'#0f172a',fontSize:'12.5px'}}>
                {clientName}{relativeName ? ` (${relationType} ${relativeName})` : ''}
              </div>
              {(clientFirmName || clientIndustryType) && (
                <div style={{color:'#0f172a',fontWeight:700,marginTop:'1px'}}>
                  {clientFirmName}{clientFirmName && clientIndustryType ? ' - ' : ''}{clientIndustryType}
                </div>
              )}
              <div style={{color:'#475569',marginTop:'2px'}}>Phone: <b>{clientPhone}</b></div>
              <div style={{color:'#475569',marginTop:'1px'}}>{clientCityState}</div>
              <div style={{color:'#0f172a',fontWeight:700,marginTop:'2px'}}>
                Aadhaar: {aadhaarNo || 'N/A'} | PAN: {panNo || 'N/A'} | GSTIN: {gstNo || '-'}{isCommercialCategory && rooftopAreaSqFt ? ` | Area: ${rooftopAreaSqFt} Sq. Ft.` : ''}
              </div>
            </div>
          </div>

          <QuotationTable m={m} />

          {/* Section 2: 3-Stat Metric Cards with High-Grade Vector SVGs */}
          <div>
            <div style={{fontSize:'10.5px',fontWeight:800,color:'#64748b',textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:'6px'}}>
              Energy Generation &amp; Annual Financial Returns
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:'10px'}}>
              {/* Card 1: Generation Yield */}
              <div style={{background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'4px',padding:'9px 12px'}}>
                <div style={{fontSize:'10px',fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'0.3px',display:'flex',alignItems:'center',gap:'6px'}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                  <span>Annual Generation</span>
                </div>
                <div style={{fontSize:'15px',fontWeight:800,color:'#0f172a',marginTop:'4px'}}>
                  {fmt(annualSolarUnits)} <span style={{fontSize:'11px',fontWeight:600,color:'#64748b'}}>kWh</span>
                </div>
                <div style={{fontSize:'10px',color:'#64748b',marginTop:'2px'}}>
                  {sunnyDays} Sunny Days / year
                </div>
              </div>

              {/* Card 2: DISCOM Tariff */}
              <div style={{background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'4px',padding:'9px 12px'}}>
                <div style={{fontSize:'10px',fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:'0.3px',display:'flex',alignItems:'center',gap:'6px'}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                    <path d="M9 18h6" />
                    <path d="M10 22h4" />
                  </svg>
                  <span>Grid Power Tariff</span>
                </div>
                <div style={{fontSize:'15px',fontWeight:800,color:'#0f172a',marginTop:'4px'}}>
                  ₹{tariffRate} <span style={{fontSize:'11px',fontWeight:600,color:'#64748b'}}>/ Unit</span>
                </div>
                <div style={{fontSize:'10px',color:'#64748b',marginTop:'2px'}}>
                  Current DISCOM rate
                </div>
              </div>

              {/* Card 3: Estimated Annual Savings */}
              <div style={{background:'#f0fdf4',border:'1px solid #86efac',borderRadius:'4px',padding:'9px 12px'}}>
                <div style={{fontSize:'10px',fontWeight:800,color:'#166534',textTransform:'uppercase',letterSpacing:'0.3px',display:'flex',alignItems:'center',gap:'6px'}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                  <span>Estimated Savings</span>
                </div>
                <div style={{fontSize:'15px',fontWeight:900,color:'#166534',marginTop:'4px'}}>
                  ₹{fmt(Math.round(annualSolarUnits * tariffRate))} <span style={{fontSize:'11px',fontWeight:600,color:'#166534'}}>/ yr</span>
                </div>
                <div style={{fontSize:'10px',color:'#15803d',marginTop:'2px',fontWeight:600}}>
                  Direct Bill Reduction
                </div>
              </div>
            </div>
          </div>

          {/* Acceptance */}
          <div>
            <div style={{background:'#2e8fd2',color:'#fff',fontWeight:800,fontSize:'13px',padding:'6px 12px',borderRadius:'2px'}}>
              Acceptance
            </div>
            <div style={{fontSize:'12px',color:'#0f172a',marginTop:'8px'}}>
              <b>{clientName}</b> accept the offer described in this document.
            </div>
            <div style={{fontSize:'12px',color:'#0f172a',marginTop:'14px',display:'flex',gap:'8px'}}>
              <span>Signed:</span>
              <span style={{borderBottom:'1px solid #0f172a',minWidth:'280px',display:'inline-block'}}>&nbsp;</span>
            </div>
            <div style={{fontSize:'12px',color:'#0f172a',marginTop:'8px'}}>
              Date: <b style={{marginLeft:'8px'}}>{proposalDateStr}</b>
            </div>
          </div>

          {/* Hypothecation / Loan Notice if applicable */}
          {loanDetails?.isLoan && (
            <div style={{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:'6px',padding:'8px 12px',fontSize:'11px',color:'#1e40af'}}>
              <b>Bank Financing Notice:</b> Solar power plant equipment is hypothecated to <b>{loanDetails.bankName || "—"}</b> (Branch: {loanDetails.branch || "—"}, IFSC: {loanDetails.ifscCode || "—"}).
            </div>
          )}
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
