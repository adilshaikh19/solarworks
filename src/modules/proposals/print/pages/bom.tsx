import type { Model } from "../model";

const getProductImageUrl = (url: string) => url;

export function BomPage({ m, pageNumber, itemsChunk, chunkIndex, totalChunks }: { m: Model; pageNumber: number; itemsChunk: Model["bomItemList"]; chunkIndex: number; totalChunks: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, capacityStr } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`bom-p${pageNumber}-${chunkIndex}`}>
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

        <p className="ft026" style={{position:'absolute',top:'146px',left:'112px',whiteSpace:'nowrap'}}>
          <b>BILL OF MATERIALS<br/>&amp; SPECIFICATIONS {totalChunks > 1 ? `(PART ${chunkIndex + 1}/${totalChunks})` : ''}</b>
        </p>
        <p className="ft027" style={{position:'absolute',top:'240px',left:'112px',width:'725px',color:'#475569',fontSize:'14px',lineHeight:'20px'}}>
          {chunkIndex === 0
            ? <>High-efficiency MNRE &amp; ALMM compliant hardware components engineered specifically for your <b>{capacityStr}</b> solar power plant.</>
            : <>Continuation of itemized hardware components engineered specifically for your <b>{capacityStr}</b> solar power plant.</>
          }
        </p>

        {/* Complete BOM Itemized Table */}
        <div style={{position:'absolute',top:'285px',left:'112px',width:'725px',borderRadius:'6px',border:'1px solid #e2e8f0',overflow:'hidden',background:'#ffffff'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:'11px',textAlign:'left'}}>
            <thead>
              <tr style={{background:'#0f172a',color:'#ffffff'}}>
                <th style={{padding:'8px 6px',fontWeight:700,width:'28px',textAlign:'center'}}>#</th>
                <th style={{padding:'8px 10px',fontWeight:700,width:'145px'}}>Component Category</th>
                <th style={{padding:'8px 6px',fontWeight:700,width:'85px',textAlign:'center'}}>Capacity</th>
                <th style={{padding:'8px 8px',fontWeight:700,width:'80px'}}>Make</th>
                <th style={{padding:'8px 10px',fontWeight:700}}>Technical Specifications</th>
                <th style={{padding:'8px 6px',fontWeight:700,width:'80px',textAlign:'center'}}>Qty</th>
                <th style={{padding:'8px 6px',fontWeight:700,width:'50px',textAlign:'center'}}>Unit</th>
                <th style={{padding:'8px 10px',fontWeight:700,width:'85px',textAlign:'right'}}>Warranty</th>
              </tr>
            </thead>
            <tbody>
              {itemsChunk.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{padding:'30px 16px',textAlign:'center',color:'#94a3b8',fontSize:'12px',fontStyle:'italic'}}>
                    No Bill of Materials (BOM) items have been added to this proposal.
                  </td>
                </tr>
              ) : (
                itemsChunk.map((item, idx) => (
                  <tr key={idx} style={{background: idx % 2 === 0 ? '#ffffff' : '#f8fafc',borderTop:'1px solid #f1f5f9'}}>
                    <td style={{padding:'6px 6px',textAlign:'center',color:'#64748b',fontWeight:700,fontFamily:'monospace',verticalAlign:'middle'}}>{item.sno}</td>
                    <td style={{padding:'6px 10px',color:'#0f172a',fontWeight:700,verticalAlign:'middle'}}>
                      <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                        {item.imageUrl && (
                          <img
                            src={getProductImageUrl(item.imageUrl)}
                            alt={item.item}
                            style={{
                              width: '28px',
                              height: '28px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              flexShrink: 0
                            }}
                          />
                        )}
                        <span>{item.item}</span>
                      </div>
                    </td>
                    <td style={{padding:'6px 6px',textAlign:'center',color:'#0f172a',fontWeight:700,fontSize:'10.5px',verticalAlign:'middle'}}>{item.capacity}</td>
                    <td style={{padding:'6px 8px',color:'#0f172a',fontWeight:600,fontSize:'11px',verticalAlign:'middle'}}>{item.make}</td>
                    <td style={{padding:'6px 10px',color:'#334155',fontSize:'11px',lineHeight:'15px',verticalAlign:'middle'}}>{item.spec}</td>
                    <td style={{padding:'6px 6px',textAlign:'center',color:'#0284c7',fontWeight:700,fontFamily:'monospace',fontSize:'11px',verticalAlign:'middle'}}>{item.qty}</td>
                    <td style={{padding:'6px 6px',textAlign:'center',color:'#475569',fontWeight:600,fontSize:'10.5px',verticalAlign:'middle'}}>{item.unit}</td>
                    <td style={{padding:'6px 10px',textAlign:'right',color:'#16a34a',fontWeight:700,fontSize:'10.5px',verticalAlign:'middle'}}>{item.warranty}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
