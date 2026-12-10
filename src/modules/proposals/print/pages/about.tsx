import type { Model } from "../model";

export function AboutPage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`about-p${pageNumber}`}>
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
          <b>ABOUT<br/>US</b>
        </p>
        <p className="ft017" style={{position:'absolute',top:'245px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          Empowering homes, commercial enterprises, and industries with high-performance solar solutions.
        </p>

        {/* About Us Narrative Container */}
        <div style={{position:'absolute',top:'295px',left:'112px',width:'670px',display:'flex',flexDirection:'column',gap:'16px'}}>
          <p style={{margin:0,fontSize:'14px',lineHeight:'23px',color:'#1e293b'}}>
            <b>{companyName}</b> is a pioneering name in the field of Solar Photovoltaic Solutions and Clean Energy Systems. With a strong legacy of trust, transparency, and innovation, we specialize in delivering end-to-end solar power solutions – from design, engineering, procurement, and installation to grid commissioning and dedicated after-sales service.
          </p>
          
          <p style={{margin:0,fontSize:'13.5px',lineHeight:'22px',color:'#334155'}}>
            Founded by visionary professionals with deep technical expertise and an uncompromising commitment to sustainability, <b>{companyName}</b> has consistently set benchmarks in the solar industry by ensuring premium component quality, long-term reliability, and complete customer satisfaction.
          </p>

          <div style={{marginTop:'4px'}}>
            <div style={{fontWeight:800,fontSize:'14px',color:'#0f172a',marginBottom:'8px',textTransform:'uppercase',letterSpacing:'0.4px'}}>
              Our Strength Lies In:
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'7px',fontSize:'13px',color:'#334155'}}>
              <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                <span style={{color:'#2e8fd2',fontWeight:800}}>•</span>
                <span><b>Comprehensive Turnkey Solutions</b> – Design, supply, installation, testing &amp; commissioning (EPC).</span>
              </div>
              <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                <span style={{color:'#2e8fd2',fontWeight:800}}>•</span>
                <span><b>Cutting-Edge Technology</b> – Tier-1 high-efficiency PV modules, advanced inverters, and durable mounting structures.</span>
              </div>
              <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                <span style={{color:'#2e8fd2',fontWeight:800}}>•</span>
                <span><b>Expert Technical Team</b> – Highly skilled professionals with rich experience in residential and commercial solar projects.</span>
              </div>
              <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                <span style={{color:'#2e8fd2',fontWeight:800}}>•</span>
                <span><b>In-House Capabilities</b> – Designing, direct procurement, DISCOM net-metering liaisoning, and subsidy consultation.</span>
              </div>
              <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
                <span style={{color:'#2e8fd2',fontWeight:800}}>•</span>
                <span><b>Customer-Centric Approach</b> – Tailored solutions that maximize energy generation and long-term financial savings.</span>
              </div>
            </div>
          </div>

          <div style={{background:'#f0f9ff',borderLeft:'4px solid #2e8fd2',padding:'12px 16px',borderRadius:'0 6px 6px 0',marginTop:'8px'}}>
            <div style={{fontWeight:800,fontSize:'13.5px',color:'#0369a1',marginBottom:'4px'}}>
              Our Philosophy: “Greener | Cleaner | Smarter Energy”
            </div>
            <div style={{fontSize:'12.5px',color:'#334155',lineHeight:'19px'}}>
              We aim to empower industries, commercial enterprises, and households alike. Today, <b>{companyName}</b> is recognized as a trusted partner in clean energy transformation, helping clients achieve energy independence while contributing towards a greener planet.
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
