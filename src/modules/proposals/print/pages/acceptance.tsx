import { AcceptanceSummary } from "./acceptance-summary";
import type { Model } from "../model";

export function AcceptancePage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, clientName, clientPhone, clientAddress, clientCityState, proposalDateStr, projectRefNo } = m;

  // Each tenant uploads its own stamp (Settings); the slot stays empty until then.
  const companyStampSrc = m.stampSrc;
  const companyDisplayName = companyName || "Solar Solutions Pvt Ltd";

  return (
    <div className="page-shell" data-page={pageNumber} key={`acceptance-p${pageNumber}`}>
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
          <b>CUSTOMER ACCEPTANCE<br/>&amp; DECLARATION</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'243px',left:'112px',width:'670px',color:'#475569',fontSize:'14px',lineHeight:'19px'}}>
          Formal acceptance of solar quotation, project deliverables, payment milestones, and statutory terms &amp; conditions.
        </p>

        {/* Main Content Container */}
        <div style={{position:'absolute',top:'280px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'14px'}}>

          <AcceptanceSummary m={m} />
          {/* Section 2: Formal Customer Acceptance Declaration Block */}
          <div style={{
            border: '1.5px solid #000000',
            background: '#ffffff',
            fontFamily: "'Geist', sans-serif"
          }}>
            <div style={{
              background: '#b9d5ec',
              borderBottom: '1.5px solid #000000',
              padding: '6px 12px',
              fontWeight: 800,
              fontSize: '12px',
              color: '#000000',
              textTransform: 'uppercase',
              letterSpacing: '0.4px'
            }}>
              ग्राहक की स्वीकृति / CUSTOMER ACCEPTANCE DECLARATION
            </div>

            <div style={{padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px', color: '#0f172a', lineHeight: '16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0'}}>
              <div style={{fontWeight: 700, color: '#047857', display: 'flex', gap: '6px', alignItems: 'flex-start'}}>
                <span style={{fontWeight: 900}}>✓</span>
                <span>मैं/हमने Quotation, payment terms और उपरोक्त Terms &amp; Conditions पढ़कर समझ लिए हैं और स्वीकार करते हैं।</span>
              </div>
              <div style={{fontWeight: 600, color: '#1e40af', display: 'flex', gap: '6px', alignItems: 'flex-start'}}>
                <span style={{fontWeight: 900}}>✓</span>
                <span>I/We have read, understood, and accepted the Quotation, payment terms, and the above Terms &amp; Conditions.</span>
              </div>
              <div style={{fontWeight: 500, color: '#475569', fontSize: '10.5px', display: 'flex', gap: '6px', alignItems: 'flex-start'}}>
                <span style={{fontWeight: 900, color: '#2e8fd2'}}>✓</span>
                <span>I/We authorize <b>{companyDisplayName}</b> to initiate equipment procurement, site engineering, DISCOM net-metering documentation, and central/state subsidy filing on my/our behalf.</span>
              </div>
            </div>

            {/* Pre-filled Customer & Project Coordinates */}
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', fontSize: '11px', background: '#ffffff'}}>
              <div style={{padding: '6px 12px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0'}}>
                <span style={{color: '#64748b', fontWeight: 600}}>ग्राहक का नाम / Customer Name:</span>
                <span style={{fontWeight: 800, color: '#0f172a', marginLeft: '6px'}}>{clientName}</span>
              </div>
              <div style={{padding: '6px 12px', borderBottom: '1px solid #e2e8f0'}}>
                <span style={{color: '#64748b', fontWeight: 600}}>मोबाइल नंबर / Mobile Number:</span>
                <span style={{fontWeight: 800, color: '#0f172a', marginLeft: '6px'}}>{clientPhone}</span>
              </div>

              <div style={{padding: '6px 12px', borderBottom: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0'}}>
                <span style={{color: '#64748b', fontWeight: 600}}>Quotation No.:</span>
                <span style={{fontWeight: 800, color: '#0f172a', marginLeft: '6px'}}>{projectRefNo}</span>
              </div>
              <div style={{padding: '6px 12px', borderBottom: '1px solid #e2e8f0'}}>
                <span style={{color: '#64748b', fontWeight: 600}}>दिनांक / Date:</span>
                <span style={{fontWeight: 800, color: '#0f172a', marginLeft: '6px'}}>{proposalDateStr}</span>
              </div>

              <div style={{padding: '6px 12px', gridColumn: 'span 2'}}>
                <span style={{color: '#64748b', fontWeight: 600}}>Installation Address:</span>
                <span style={{fontWeight: 700, color: '#0f172a', marginLeft: '6px'}}>{clientAddress}, {clientCityState}</span>
              </div>
            </div>
          </div>

          {/* Section 3: Statutory & Delivery Confirmation Advisory */}
          <div style={{
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '4px',
            padding: '8px 12px',
            fontSize: '10.5px',
            lineHeight: '15px',
            color: '#1e40af'
          }}>
            <b>महत्वपूर्ण सूचना / Execution Advisory:</b> System delivery &amp; structural installation shall commence strictly upon clearance of advance payment and submission of required KYC/DISCOM documents. Subsidy disbursement is directly executed by MNRE via DBT upon net-meter installation by DISCOM.
          </div>

          {/* Section 4: Dual Sign-off Block with Company Stamp */}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '16px', padding: '0 8px'}}>
            <div style={{position: 'relative'}}>
              <div style={{fontSize: '12.5px', fontWeight: 800, color: '#0f172a'}}>For {companyDisplayName}</div>
              
              {/* Stamp Overlay */}
              <div style={{position: 'relative', width: '230px', height: '85px', display: 'flex', alignItems: 'center'}}>
                {companyStampSrc ? (
                  <img 
                    src={companyStampSrc} 
                    alt={`${companyDisplayName} Stamp`} 
                    style={{
                      position: 'absolute',
                      bottom: '-12px',
                      left: '5px',
                      height: '110px',
                      width: 'auto',
                      maxWidth: '230px',
                      objectFit: 'contain',
                      opacity: 0.95,
                      pointerEvents: 'none'
                    }} 
                  />
                ) : null}
              </div>
              
              <div style={{borderBottom: '1.5px dotted #94a3b8', width: '230px'}}></div>
              <div style={{fontSize: '11px', color: '#64748b', marginTop: '4px', fontWeight: 600}}>
                {companyDisplayName} अधिकृत हस्ताक्षर / Authorised Signatory &amp; Stamp
              </div>
            </div>

            <div style={{textAlign: 'right'}}>
              <div style={{fontSize: '12.5px', fontWeight: 800, color: '#0f172a'}}>ग्राहक के हस्ताक्षर / Customer Acceptance</div>
              <div style={{marginTop: '80px', borderBottom: '1.5px dotted #94a3b8', width: '230px', marginLeft: 'auto'}}></div>
              <div style={{fontSize: '11px', color: '#64748b', marginTop: '4px', fontWeight: 600}}>
                अधिकृत हस्ताक्षर / Specimen Signature &amp; Date
              </div>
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
