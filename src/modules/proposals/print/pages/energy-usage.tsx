import { fmt } from "../fmt";
import type { Model } from "../model";

export function EnergyUsagePage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, dailyConsumptionKWh, annualConsumptionKWh, co2SavedKg, annualBillBeforeSolar, monthlyBillBeforeSolar, annualBillAfterSolar, roundedMaxAnnualBill, monthlyUnitsList, maxMonthlyKWh } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`energy-p${pageNumber}`}>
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
          <b>ENERGY<br/>USAGE</b>
        </p>
        <p className="ft027" style={{position:'absolute',top:'240px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          We have analysed your energy consumption pattern based on your sanction load and electricity tariff.<br/>
          Here is your estimated power requirement and the direct impact of solar energy on your electricity bills.
        </p>

        {/* Key Consumption Stats */}
        <div style={{position:'absolute',top:'303px',left:'112px',display:'flex',flexDirection:'column',gap:'6px',fontSize:'15.5px'}}>
          <div style={{display:'flex',gap:'8px'}}>
            <b style={{color:'#1e293b'}}>Average Energy Use Per Day:</b>
            <span style={{color:'#0284c7',fontWeight:700}}>{dailyConsumptionKWh} kWh / day</span>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <b style={{color:'#1e293b'}}>Total Annual Energy Needs:</b>
            <span style={{color:'#0f172a',fontWeight:600}}>{fmt(annualConsumptionKWh)} kWh <span style={{color:'#64748b',fontSize:'14px'}}>(Avoids ~{fmt(co2SavedKg)} kg CO₂ / year)</span></span>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <b style={{color:'#1e293b'}}>Estimated Power Bill Before Solar:</b>
            <span style={{color:'#dc2626',fontWeight:700}}>₹{fmt(monthlyBillBeforeSolar)} / month <span style={{color:'#64748b',fontSize:'13.5px',fontWeight:500}}>(~₹{fmt(annualBillBeforeSolar)} / year)</span></span>
          </div>
        </div>

        {/* Title: Monthly Energy Needs */}
        <p className="ft019" style={{position:'absolute',top:'415px',left:'112px',whiteSpace:'nowrap',fontSize:'17px',fontWeight:800,color:'#0f172a',letterSpacing:'0.5px'}}>
          MONTHLY ESTIMATED ENERGY NEEDS (kWh)
        </p>

        {/* Graph 1: Monthly Energy Needs SVG Chart */}
        <div style={{position:'absolute',top:'445px',left:'112px',width:'670px',height:'270px',background:'#f8fafc',borderRadius:'8px',border:'1px solid #e2e8f0',padding:'16px 20px 12px',display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
          <div style={{flex:1,position:'relative'}}>
            <svg viewBox="0 0 630 180" style={{width:'100%',height:'100%',overflow:'visible'}}>
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const y = 150 - pct * 130;
                const val = Math.round(maxMonthlyKWh * pct);
                return (
                  <g key={idx}>
                    <line x1="45" y1={y} x2="620" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                    <text x="38" y={y + 3.5} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace" fontWeight="600">{val}</text>
                  </g>
                );
              })}

              {monthlyUnitsList.map((item, idx) => {
                const barWidth = 28;
                const spacing = 48;
                const x = 58 + idx * spacing;
                const barHeight = maxMonthlyKWh > 0 ? (item.units / maxMonthlyKWh) * 130 : 0;
                const y = 150 - barHeight;

                return (
                  <g key={idx} className="group">
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="3"
                      fill="#38bdf8"
                      fillOpacity="0.85"
                      stroke="#0284c7"
                      strokeWidth="1.5"
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#0369a1"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {item.units}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="166"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#475569"
                      fontWeight="600"
                    >
                      {item.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Title: Effect of Solar on Your Annual Power Bill */}
        <p className="ft019" style={{position:'absolute',top:'745px',left:'112px',whiteSpace:'nowrap',fontSize:'17px',fontWeight:800,color:'#0f172a',letterSpacing:'0.5px'}}>
          EFFECT OF SOLAR ON YOUR ANNUAL POWER BILL
        </p>

        {/* Graph 2: Power Bill Before vs After Solar */}
        <div style={{position:'absolute',top:'785px',left:'112px',width:'670px',height:'330px',background:'#ffffff',borderRadius:'8px',border:'1px solid #e2e8f0',padding:'20px 24px 16px',display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
          <div style={{flex:1,position:'relative'}}>
            <svg viewBox="0 0 620 210" style={{width:'100%',height:'100%',overflow:'visible'}}>
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const y = 165 - pct * 140;
                const val = Math.round(roundedMaxAnnualBill * pct);
                return (
                  <g key={idx}>
                    <line x1="60" y1={y} x2="600" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                    <text
                      x="52"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748b"
                      fontFamily="monospace"
                      fontWeight="600"
                    >
                      ₹{fmt(val)}
                    </text>
                  </g>
                );
              })}

              <rect
                x="170"
                y={165 - (annualBillBeforeSolar / (roundedMaxAnnualBill || 1)) * 140}
                width="130"
                height={(annualBillBeforeSolar / (roundedMaxAnnualBill || 1)) * 140}
                fill="#535353"
              />

              <rect
                x="300"
                y={165 - (annualBillAfterSolar / (roundedMaxAnnualBill || 1)) * 140}
                width="130"
                height={(annualBillAfterSolar / (roundedMaxAnnualBill || 1)) * 140}
                fill="#2e8fd2"
              />

              <text
                x="300"
                y="188"
                textAnchor="middle"
                fontSize="12"
                fill="#64748b"
                fontWeight="600"
              >
                Power Bill
              </text>
            </svg>
          </div>

          <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:'24px',marginTop:'6px',fontSize:'12px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
              <span style={{width:'13px',height:'13px',background:'#535353',display:'inline-block'}}></span>
              <span style={{color:'#334155',fontWeight:600}}>Power Bill Before Solar</span>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
              <span style={{width:'13px',height:'13px',background:'#2e8fd2',display:'inline-block'}}></span>
              <span style={{color:'#334155',fontWeight:600}}>Power Bill After Solar</span>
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
