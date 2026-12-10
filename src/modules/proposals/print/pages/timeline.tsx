import type { Model } from "../model";

export function TimelinePage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, capacityStr, scheduleFeasibility, scheduleDispatch, scheduleInstallation, scheduleCommissioning, scheduleTotal, isCommercialCategory } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`timeline-p${pageNumber}`}>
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
          <b>PROJECT TIMELINES<br/>&amp; CHECKLIST</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'245px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          Structured execution roadmap and mandatory statutory documentation checklist for your <b>{capacityStr}</b> solar installation.
        </p>

        {/* Timelines & Milestone Steps */}
        <div style={{position:'absolute',top:'295px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'16px'}}>
          <div style={{display:'grid',gridTemplateColumns:'repeat(2, 1fr)',gap:'12px'}}>
            <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:'8px',padding:'12px 14px'}}>
              <div style={{fontSize:'10.5px',fontWeight:800,color:'#2e8fd2',textTransform:'uppercase',letterSpacing:'0.4px'}}>Stage 1</div>
              <div style={{fontSize:'13px',fontWeight:800,color:'#0f172a',marginTop:'2px'}}>Feasibility &amp; Portal Sanction</div>
              <div style={{fontSize:'12px',color:'#64748b',marginTop:'2px'}}>DISCOM online filing &amp; site feasibility: <b>{scheduleFeasibility} Days</b></div>
            </div>

            <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:'8px',padding:'12px 14px'}}>
              <div style={{fontSize:'10.5px',fontWeight:800,color:'#2e8fd2',textTransform:'uppercase',letterSpacing:'0.4px'}}>Stage 2</div>
              <div style={{fontSize:'13px',fontWeight:800,color:'#0f172a',marginTop:'2px'}}>Material Dispatch &amp; Delivery</div>
              <div style={{fontSize:'12px',color:'#64748b',marginTop:'2px'}}>Tier-1 panels, inverter &amp; MMS transit: <b>{scheduleDispatch} Days</b></div>
            </div>

            <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:'8px',padding:'12px 14px'}}>
              <div style={{fontSize:'10.5px',fontWeight:800,color:'#2e8fd2',textTransform:'uppercase',letterSpacing:'0.4px'}}>Stage 3</div>
              <div style={{fontSize:'13px',fontWeight:800,color:'#0f172a',marginTop:'2px'}}>Mechanical &amp; Electrical Erection</div>
              <div style={{fontSize:'12px',color:'#64748b',marginTop:'2px'}}>Structure mounting, cabling &amp; earthing: <b>{scheduleInstallation} Days</b></div>
            </div>

            <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:'8px',padding:'12px 14px'}}>
              <div style={{fontSize:'10.5px',fontWeight:800,color:'#2e8fd2',textTransform:'uppercase',letterSpacing:'0.4px'}}>Stage 4</div>
              <div style={{fontSize:'13px',fontWeight:800,color:'#0f172a',marginTop:'2px'}}>Testing, Net Meter &amp; Grid Sync</div>
              <div style={{fontSize:'12px',color:'#64748b',marginTop:'2px'}}>Joint DISCOM inspection &amp; commissioning: <b>{scheduleCommissioning} Days</b></div>
            </div>
          </div>

          <div style={{background:'#f0fdf4',border:'1px solid #86efac',borderRadius:'8px',padding:'10px 14px',display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:'12px',color:'#166534',fontWeight:700}}>
            <span>Total Estimated Turnkey Completion Timeline</span>
            <span style={{fontSize:'14px',fontWeight:900,color:'#15803d'}}>{scheduleTotal} Working Days</span>
          </div>

          {/* Document Checklist */}
          <div>
            <div style={{fontSize:'13px',fontWeight:800,color:'#0f172a',textTransform:'uppercase',letterSpacing:'0.4px',marginBottom:'8px'}}>
              Mandatory Customer KYC &amp; Verification Checklist
            </div>
            <div style={{borderRadius:'6px',overflow:'hidden',border:'1px solid #e2e8f0'}}>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:'11.5px'}}>
                <thead>
                  <tr style={{background:'#f1f5f9',borderBottom:'1.5px solid #cbd5e1',textAlign:'left'}}>
                    <th style={{padding:'7px 10px',fontWeight:800,color:'#0f172a',width:'40px',textAlign:'center'}}>#</th>
                    <th style={{padding:'7px 10px',fontWeight:800,color:'#0f172a'}}>Document Title</th>
                    <th style={{padding:'7px 10px',fontWeight:800,color:'#0f172a',width:'140px'}}>Purpose</th>
                    <th style={{padding:'7px 10px',fontWeight:800,color:'#0f172a',width:'100px',textAlign:'center'}}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(isCommercialCategory ? [
                    { name: "Aadhaar Card", purpose: "Identity Proof" },
                    { name: "Electricity Bill", purpose: "CA / Account Verification" },
                    { name: "GST Number", purpose: "Business / Tax Registration" },
                    { name: "Phone Number", purpose: "Contact & OTP" },
                    { name: "Email ID", purpose: "Communication" },
                    { name: "Passport Size Photo", purpose: "DISCOM Application" },
                    { name: "Company Letterhead", purpose: "Business Authorization" },
                    { name: "PAN Card", purpose: "Tax / Billing" },
                    { name: "Empty Roof & Shed Photo (Geo-Tagged)", purpose: "Site / Shadow Assessment" },
                  ] : [
                    { name: "Aadhaar Card", purpose: "Identity Proof" },
                    { name: "Electricity Bill", purpose: "CA / Account Verification" },
                    { name: "Passbook Copy", purpose: "DBT Subsidy Transfer" },
                    { name: "Passport Size Photo", purpose: "DISCOM Application" },
                    { name: "Signature on Blank Page", purpose: "Application Authorization" },
                    { name: "PAN Card", purpose: "Tax / Billing" },
                    { name: "Phone Number", purpose: "Contact & OTP" },
                    { name: "Email ID", purpose: "Communication" },
                    { name: "Empty Roof Photo (x2)", purpose: "Site / Shadow Assessment" },
                    { name: "Family ID", purpose: "Haryana Govt Record" },
                    { name: "Ownership Proof (Registry / PID / Gram Panchayat Letter)", purpose: "Rooftop Authorization" },
                  ]).map((doc, idx) => (
                    <tr key={idx} style={{background: idx % 2 === 0 ? '#ffffff' : '#f8fafc',borderBottom:'1px solid #e2e8f0'}}>
                      <td style={{padding:'6px 10px',textAlign:'center',color:'#64748b',fontWeight:700}}>{idx + 1}</td>
                      <td style={{padding:'6px 10px',color:'#0f172a',fontWeight:600}}>{doc.name}</td>
                      <td style={{padding:'6px 10px',color:'#64748b'}}>{doc.purpose}</td>
                      <td style={{padding:'6px 10px',textAlign:'center',color:'#ea580c',fontWeight:700}}>
                        Required
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{marginTop:'8px',display:'flex',flexDirection:'column',gap:'4px',fontSize:'11px',color:'#0f172a'}}>
              <div><b>Note 1:</b> All documents are required for applying rooftop application.</div>
              <div><b>Note 2:</b> Send all documents to: <b>7071728572, 7404666270</b></div>
            </div>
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
