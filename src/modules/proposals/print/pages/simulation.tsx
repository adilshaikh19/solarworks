import { ShieldCheck } from "lucide-react";
import { fmt } from "../fmt";
import type { Model } from "../model";

export function SimulationPage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, capacityStr, dailyAvgSolarKWh, totalAnnualSolarProductionKWh, solarExportPct, selfConsumedPct, monthlySolarYieldList, roundedMaxDailyYield, roundedMaxHourlyKW, chartWidth, chartHeight, originX, originY, solarLinePath, solarAreaPath, usageLinePath, usageAreaPath } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`sim-p${pageNumber}`}>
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
          <b>SOLAR<br/>SIMULATION</b>
        </p>
        <p className="ft027" style={{position:'absolute',top:'240px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          Below is the estimated solar production for your <b>{capacityStr}</b> system.
        </p>

        {/* Key Metrics */}
        <div style={{position:'absolute',top:'290px',left:'112px',display:'flex',flexDirection:'column',gap:'4px',fontSize:'15px'}}>
          <div style={{display:'flex',gap:'8px'}}>
            <b style={{color:'#1e293b'}}>Daily Average Solar Yield:</b>
            <span style={{color:'#0284c7',fontWeight:700}}>{dailyAvgSolarKWh} kWh / day</span>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <b style={{color:'#1e293b'}}>Total Annual Generation:</b>
            <span style={{color:'#0f172a',fontWeight:700}}>{fmt(totalAnnualSolarProductionKWh)} kWh / year</span>
          </div>
        </div>

        {/* Sub-header 1 */}
        <p className="ft019" style={{position:'absolute',top:'360px',left:'112px',whiteSpace:'nowrap',fontSize:'17px',fontWeight:800,color:'#0f172a',letterSpacing:'0.5px'}}>
          DAILY SOLAR PRODUCTION PER MONTH (kWh/day)
        </p>

        {/* Graph 1 */}
        <div style={{position:'absolute',top:'392px',left:'112px',width:'670px',height:'230px',background:'#f8fafc',borderRadius:'8px',border:'1px solid #e2e8f0',padding:'16px 20px 10px',display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
          <div style={{flex:1,position:'relative'}}>
            <svg viewBox="0 0 630 160" style={{width:'100%',height:'100%',overflow:'visible'}}>
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const y = 135 - pct * 115;
                const val = Math.round(roundedMaxDailyYield * pct);
                return (
                  <g key={idx}>
                    <line x1="45" y1={y} x2="620" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                    <text x="38" y={y + 3.5} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace" fontWeight="600">{val}</text>
                  </g>
                );
              })}

              {monthlySolarYieldList.map((item, idx) => {
                const barWidth = 28;
                const spacing = 48;
                const x = 58 + idx * spacing;
                const barHeight = roundedMaxDailyYield > 0 ? (item.dailyAvg / roundedMaxDailyYield) * 115 : 0;
                const y = 135 - barHeight;

                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="3"
                      fill="#2e8fd2"
                      stroke="#0284c7"
                      strokeWidth="1"
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 4}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#0284c7"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      {item.dailyAvg}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="150"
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

        {/* Sub-header 2 */}
        <p className="ft019" style={{position:'absolute',top:'645px',left:'112px',whiteSpace:'nowrap',fontSize:'17px',fontWeight:800,color:'#0f172a',letterSpacing:'0.5px'}}>
          DAILY SOLAR PRODUCTION VS USAGE PATTERN (24-Hour Cycle)
        </p>

        {/* Graph 2 */}
        <div style={{position:'absolute',top:'677px',left:'112px',width:'670px',height:'230px',background:'#f8fafc',borderRadius:'8px',border:'1px solid #e2e8f0',padding:'16px 20px 10px'}}>
          <svg viewBox="0 0 630 160" style={{width:'100%',height:'100%',overflow:'visible'}}>
            <defs>
              <linearGradient id="solarAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2e8fd2" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#2e8fd2" stopOpacity="0.05" />
              </linearGradient>
              <linearGradient id="usageAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
              const y = originY - pct * chartHeight;
              const val = (roundedMaxHourlyKW * pct).toFixed(1);
              return (
                <g key={idx}>
                  <line x1="45" y1={y} x2="620" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                  <text x="38" y={y + 3.5} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace" fontWeight="600">{val} kW</text>
                </g>
              );
            })}

            <path d={solarAreaPath} fill="url(#solarAreaGrad)" />
            <path d={solarLinePath} fill="none" stroke="#0284c7" strokeWidth="2.5" />

            <path d={usageAreaPath} fill="url(#usageAreaGrad)" />
            <path d={usageLinePath} fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="4 3" />

            {[0, 3, 6, 9, 12, 15, 18, 21, 23].map((hr) => {
              const x = originX + (hr / 23) * chartWidth;
              const label = hr === 0 ? "12 AM" : hr < 12 ? `${hr} AM` : hr === 12 ? "12 PM" : `${hr - 12} PM`;
              return (
                <g key={hr}>
                  <line x1={x} y1={originY} x2={x} y2={originY + 4} stroke="#94a3b8" strokeWidth="1" />
                  <text x={x} y={originY + 16} textAnchor="middle" fontSize="10" fill="#475569" fontWeight="600">{label}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div style={{position:'absolute',top:'918px',left:'112px',width:'670px',display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 18px',background:'#f8fafc',borderRadius:'6px',border:'1px solid #e2e8f0',fontSize:'12.5px'}}>
          <div style={{display:'flex',gap:'20px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
              <span style={{width:'14px',height:'14px',background:'#2e8fd2',borderRadius:'3px',display:'inline-block'}}></span>
              <span style={{fontWeight:700,color:'#0f172a'}}>Solar Generation Curve</span>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
              <span style={{width:'14px',height:'3px',background:'#d97706',display:'inline-block'}}></span>
              <span style={{fontWeight:700,color:'#0f172a'}}>Load Consumption Profile</span>
            </div>
          </div>

          <div style={{display:'flex',gap:'16px',color:'#334155',fontWeight:600}}>
            <span>Solar Export: <b style={{color:'#0284c7'}}>{solarExportPct}%</b></span>
            <span>Self Consumption: <b style={{color:'#16a34a'}}>{selfConsumedPct}%</b></span>
          </div>
        </div>

        {/* Quality Standard Note */}
        <div style={{position:'absolute',top:'980px',left:'112px',width:'670px',padding:'12px 16px',background:'#eff6ff',borderRadius:'6px',border:'1px solid #bfdbfe',display:'flex',alignItems:'center',gap:'10px',fontSize:'11.5px',color:'#1e40af'}}>
          <ShieldCheck className="w-5 h-5 flex-shrink-0 text-[#2563eb]" />
          <div>
            <b>Grid-Tied Synchronization:</b> Excess solar electricity generated during peak daylight hours is automatically exported to the DISCOM grid through the bi-directional net-meter, earning monetary credits on your power bill.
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
