import { Layers, CheckCircle2, Clock } from "lucide-react";
import type { Model } from "../model";

export function ScopePage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, scopeMatrixList, particularsIncludedList, particularsNotIncludedList } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`scope-p${pageNumber}`}>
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
          <b>SCOPE OF WORK<br/>&amp; PARTICULARS</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'245px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          Clear demarcation of turnkey execution responsibilities, hardware deliverables, and client scope for seamless project execution.
        </p>

        {/* Main Content Container */}
        <div style={{position:'absolute',top:'290px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'20px'}}>
          
          {/* Section 1: Scope of Work & Responsibilities */}
          <div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'10px',borderBottom:'1.5px solid #0f172a',paddingBottom:'8px'}}>
              <div style={{fontSize:'14.5px',fontWeight:800,color:'#0f172a',textTransform:'uppercase',letterSpacing:'0.5px',display:'flex',alignItems:'center',gap:'8px'}}>
                <Layers className="w-4 h-4 text-[#2e8fd2]" />
                <span>Scope of Work &amp; Responsibilities</span>
              </div>
            </div>

            <div style={{borderRadius:'6px',overflow:'hidden',border:'1px solid #e2e8f0'}}>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:'12px',fontFamily:"'Geist', sans-serif"}}>
                <thead>
                  <tr style={{background:'#f1f5f9',borderBottom:'1.5px solid #cbd5e1'}}>
                    <th style={{textAlign:'left',padding:'8px 12px',fontWeight:800,color:'#0f172a',width:'64%'}}>Activity / Scope Description</th>
                    <th style={{textAlign:'center',padding:'8px 6px',fontWeight:800,color:'#0f172a',width:'18%'}}>{companyName}</th>
                    <th style={{textAlign:'center',padding:'8px 6px',fontWeight:800,color:'#0f172a',width:'18%'}}>Client / Owner</th>
                  </tr>
                </thead>
                <tbody>
                  {scopeMatrixList.map((row, idx) => (
                    <tr key={idx} style={{background: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom:'1px solid #e2e8f0'}}>
                      <td style={{padding:'6.5px 12px',color:'#1e293b',fontWeight:500,lineHeight:'16px'}}>
                        {row.item}
                      </td>
                      <td style={{padding:'6.5px 6px',textAlign:'center'}}>
                        {row.contractor ? (
                          <span style={{color:'#16a34a',fontWeight:800,fontSize:'11.5px',background:'#dcfce7',padding:'2px 8px',borderRadius:'4px',display:'inline-block'}}>
                            ✓ In Scope
                          </span>
                        ) : (
                          <span style={{color:'#94a3b8'}}>-</span>
                        )}
                      </td>
                      <td style={{padding:'6.5px 6px',textAlign:'center'}}>
                        {row.client ? (
                          <span style={{color:'#0284c7',fontWeight:800,fontSize:'11.5px',background:'#e0f2fe',padding:'2px 8px',borderRadius:'4px',display:'inline-block'}}>
                            ✓ Client Scope
                          </span>
                        ) : (
                          <span style={{color:'#94a3b8'}}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Scope Deliverables & Exclusions (2-Column Grid) */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(2, 1fr)',gap:'14px'}}>
            <div style={{background:'#f0fdf4',border:'1px solid #86efac',borderRadius:'8px',padding:'14px 16px'}}>
              <div style={{fontWeight:800,fontSize:'13px',color:'#166534',marginBottom:'10px',display:'flex',alignItems:'center',gap:'8px',textTransform:'uppercase',letterSpacing:'0.3px'}}>
                <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                <span>Scope of Supply &amp; Services</span>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'7px',fontSize:'11.5px',color:'#14532d',lineHeight:'16px'}}>
                {particularsIncludedList.map((inc, idx) => (
                  <div key={idx} style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                    <span style={{color:'#16a34a',fontWeight:800}}>✓</span>
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{background:'#fffbeb',border:'1px solid #fde68a',borderRadius:'8px',padding:'14px 16px'}}>
              <div style={{fontWeight:800,fontSize:'13px',color:'#92400e',marginBottom:'10px',display:'flex',alignItems:'center',gap:'8px',textTransform:'uppercase',letterSpacing:'0.3px'}}>
                <Clock className="w-4 h-4 text-[#d97706]" />
                <span>Customer Scope &amp; Exclusions</span>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:'7px',fontSize:'11.5px',color:'#78350f',lineHeight:'16px'}}>
                {particularsNotIncludedList.map((exc, idx) => (
                  <div key={idx} style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                    <span style={{color:'#d97706',fontWeight:800}}>•</span>
                    <span>{exc}</span>
                  </div>
                ))}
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
