import { fmt } from "../fmt";
import type { Model } from "../model";

export function BankMilestonesPage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, netPayableAmount, bankName, accountNumber, ifscCode, branchName, accountHolderName, companyPan, milestonesList } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`bank-p${pageNumber}`}>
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
        <p className="ft026" style={{position:'absolute',top:'130px',left:'112px',whiteSpace:'nowrap'}}>
          <b>BANK DETAILS &amp;<br/>TERMS &amp; CONDITIONS</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'228px',left:'112px',width:'670px',color:'#475569',fontSize:'13px',lineHeight:'18px'}}>
          Official banking coordinates, stage-wise payment terms, and statutory terms &amp; conditions.
        </p>

        {/* Main Content */}
        <div style={{position:'absolute',top:'285px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'12px'}}>

          {/* Company Bank Account Details */}
          <div style={{border:'1px solid #9ca3af',borderRadius:'2px',overflow:'hidden'}}>
            <div style={{background:'#dbeafe',fontSize:'11px',fontWeight:800,color:'#0f172a',padding:'6px 12px',borderBottom:'1px solid #9ca3af'}}>
              COMPANY BANK ACCOUNT DETAILS (FOR NEFT / RTGS / IMPS / UPI)
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',fontSize:'11.5px'}}>
              <div style={{padding:'7px 12px',borderRight:'1px solid #9ca3af',borderBottom:'1px solid #9ca3af'}}>
                <div style={{fontSize:'9.5px',fontWeight:700,color:'#64748b'}}>ACCOUNT HOLDER / BENEFICIARY</div>
                <div style={{fontWeight:800,color:'#0f172a'}}>{accountHolderName}</div>
              </div>
              <div style={{padding:'7px 12px',borderBottom:'1px solid #9ca3af'}}>
                <div style={{fontSize:'9.5px',fontWeight:700,color:'#64748b'}}>BANK NAME</div>
                <div style={{fontWeight:800,color:'#0f172a'}}>{bankName}</div>
              </div>
              <div style={{padding:'7px 12px',borderRight:'1px solid #9ca3af',borderBottom:'1px solid #9ca3af'}}>
                <div style={{fontSize:'9.5px',fontWeight:700,color:'#64748b'}}>ACCOUNT NUMBER</div>
                <div style={{fontWeight:800,color:'#0f172a',fontFamily:'monospace'}}>{accountNumber}</div>
              </div>
              <div style={{padding:'7px 12px',borderBottom:'1px solid #9ca3af'}}>
                <div style={{fontSize:'9.5px',fontWeight:700,color:'#64748b'}}>IFSC CODE</div>
                <div style={{fontWeight:800,color:'#0f172a',fontFamily:'monospace'}}>{ifscCode}</div>
              </div>
              <div style={{padding:'7px 12px',borderRight:'1px solid #9ca3af'}}>
                <div style={{fontSize:'9.5px',fontWeight:700,color:'#64748b'}}>ACCOUNT TYPE</div>
                <div style={{fontWeight:700,color:'#0f172a'}}>{branchName} | Current Account</div>
              </div>
              <div style={{padding:'7px 12px'}}>
                <div style={{fontSize:'9.5px',fontWeight:700,color:'#64748b'}}>PAN &amp; GSTIN</div>
                <div style={{fontWeight:700,color:'#0f172a'}}>PAN: {companyPan} | GST: {companyGstin}</div>
              </div>
            </div>
          </div>

          {/* Payment Milestones Table */}
          <div style={{border:'1px solid #9ca3af',borderRadius:'2px',overflow:'hidden'}}>
            <div style={{background:'#dbeafe',fontSize:'11px',fontWeight:800,color:'#0f172a',padding:'6px 12px',borderBottom:'1px solid #9ca3af'}}>
              STAGE-WISE PAYMENT TERMS &amp; MILESTONES
            </div>
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:'11.5px'}}>
              <thead>
                <tr style={{borderBottom:'1px solid #9ca3af',textAlign:'left'}}>
                  <th style={{padding:'6px 12px',fontWeight:800}}>Milestone Stage</th>
                  <th style={{padding:'6px 12px',fontWeight:800,width:'90px',textAlign:'center'}}>Share (%)</th>
                  <th style={{padding:'6px 12px',fontWeight:800,width:'150px',textAlign:'right'}}>Payable Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {milestonesList.map((m, idx) => {
                  const cleanLabel = (m.label || "").replace(/\s*\(\d+%\)\s*$/i, "").trim() || `Stage ${idx + 1}`;
                  const pct = Number(m.percentage) || 0;
                  const rowAmount = m.amount || Math.round((netPayableAmount * pct) / 100);
                  return (
                    <tr key={idx} style={{borderBottom:'1px solid #e5e7eb'}}>
                      <td style={{padding:'6px 12px',color:'#0f172a',fontWeight:600}}>{idx + 1}. {cleanLabel}</td>
                      <td style={{padding:'6px 12px',textAlign:'center',color:'#0f172a',fontWeight:700}}>{pct}%</td>
                      <td style={{padding:'6px 12px',textAlign:'right',color:'#0f172a',fontWeight:700}}>
                        ₹{fmt(rowAmount)}
                      </td>
                    </tr>
                  );
                })}
                <tr style={{background:'#f8fafc'}}>
                  <td style={{padding:'7px 12px',fontWeight:800,color:'#0f172a'}}>TOTAL PAYABLE INVOICE AMOUNT</td>
                  <td style={{padding:'7px 12px',textAlign:'center',fontWeight:800,color:'#0f172a'}}>100%</td>
                  <td style={{padding:'7px 12px',textAlign:'right',fontWeight:900,color:'#0f172a'}}>₹{fmt(netPayableAmount)}</td>
                </tr>
              </tbody>
            </table>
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
