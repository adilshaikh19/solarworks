import type { Model } from "../model";

export function ArchitecturePage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, capacityStr } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`arch-p${pageNumber}`}>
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

        <p className="ft026" style={{position:'absolute',top:'146px',left:'112px',whiteSpace:'nowrap'}}>
          <b>SYSTEM<br/>ARCHITECTURE</b>
        </p>
        <p className="ft027" style={{position:'absolute',top:'240px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          An end-to-end overview of how your <b>{capacityStr}</b> on-grid solar photovoltaic power plant generates clean electricity, powers your facility, and exports surplus energy to the utility grid.
        </p>

        {/* Top Flowchart / Schematic Workflow */}
        <div style={{
          position: 'absolute',
          top: '295px',
          left: '112px',
          width: '670px',
          background: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          padding: '14px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',width:'100%',maxWidth:'440px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'2px'}}>
              <span style={{width:'9px',height:'9px',borderRadius:'50%',background:'#f59e0b',display:'inline-block'}}></span>
              <span style={{fontSize:'12.5px',fontWeight:700,color:'#0f172a'}}>Solar PV Modules</span>
            </div>
            <div style={{color:'#94a3b8',fontSize:'12px',lineHeight:'10px',margin:'2px 0'}}>↓</div>

            <div style={{width:'100%',textAlign:'center',background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'6px',padding:'5px 12px',fontSize:'11.5px',fontWeight:700,color:'#0f172a',boxShadow:'0 1px 2px rgba(0,0,0,0.03)'}}>
              [DC Combiner Box - DCDB]
            </div>
            <div style={{color:'#94a3b8',fontSize:'12px',lineHeight:'10px',margin:'2px 0'}}>↓</div>

            <div style={{width:'100%',textAlign:'center',background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'6px',padding:'5px 12px',fontSize:'11.5px',fontWeight:700,color:'#0f172a',boxShadow:'0 1px 2px rgba(0,0,0,0.03)'}}>
              [Grid-Tie Solar Inverter]
            </div>
            <div style={{color:'#94a3b8',fontSize:'12px',lineHeight:'10px',margin:'2px 0'}}>↓</div>

            <div style={{width:'100%',textAlign:'center',background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'6px',padding:'5px 12px',fontSize:'11.5px',fontWeight:700,color:'#0f172a',boxShadow:'0 1px 2px rgba(0,0,0,0.03)'}}>
              [ACDistribution Box - ACDB]
            </div>
            <div style={{color:'#94a3b8',fontSize:'12px',lineHeight:'10px',margin:'2px 0'}}>↓</div>

            <div style={{width:'100%',textAlign:'center',background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'6px',padding:'5px 12px',fontSize:'11.5px',fontWeight:700,color:'#0f172a',boxShadow:'0 1px 2px rgba(0,0,0,0.03)'}}>
              [LT/HT Industry Panel]
            </div>
            <div style={{color:'#94a3b8',fontSize:'12px',lineHeight:'10px',margin:'2px 0'}}>↓</div>

            <div style={{width:'100%',textAlign:'center',background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'6px',padding:'5px 12px',fontSize:'11.5px',fontWeight:700,color:'#0f172a',boxShadow:'0 1px 2px rgba(0,0,0,0.03)'}}>
              [Net Meter]
            </div>
            <div style={{color:'#94a3b8',fontSize:'12px',lineHeight:'10px',margin:'2px 0'}}>↓</div>

            <div style={{width:'100%',textAlign:'center',background:'#ffffff',border:'1px solid #cbd5e1',borderRadius:'6px',padding:'5px 12px',fontSize:'11.5px',fontWeight:700,color:'#0f172a',boxShadow:'0 1px 2px rgba(0,0,0,0.03)'}}>
              [DISCOM Grid]
            </div>
          </div>
        </div>

        {/* 3D System Diagram Visual */}
        <div style={{position:'absolute',top:'640px',left:'112px',width:'670px',borderRadius:'8px',overflow:'hidden',border:'1px solid #e2e8f0',boxShadow:'0 4px 16px rgba(0,0,0,0.06)'}}>
          <img
            src="/proposal/structure.jpeg"
            alt="The Complete System"
            style={{width:'100%',height:'auto',display:'block',objectFit:'cover'}}
          />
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
