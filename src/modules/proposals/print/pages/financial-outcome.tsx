import { fmt } from "../fmt";
import { SavingsGraph } from "./savings-graph";
import type { Model } from "../model";

export function FinancialOutcomePage({ m, pageNumber }: { m: Model; pageNumber: number }) {
  const { companyName, brandLogoSrc, brandLogoAlt, companyPhone, companyEmail, companyWebsite, companyAddress, companyGstin, capacityStr, tariffRate, roiPct, paybackYears, quarterlySavings, cumulative25Years } = m;

  return (
    <div className="page-shell" data-page={pageNumber} key={`fin-p${pageNumber}`}>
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
          <b>FINANCIAL<br/>OUTCOME</b>
        </p>
        <p className="ft027" style={{position:'absolute',top:'240px',left:'112px',width:'670px',color:'#475569',fontSize:'14.5px',lineHeight:'20px'}}>
          Projected cumulative returns and power savings over the 25-year lifecycle of your <b>{capacityStr}</b> solar plant.
        </p>

        <SavingsGraph m={m} />
        {/* Legend */}
        <div style={{position:'absolute',top:'605px',left:'374px',display:'flex',alignItems:'center',gap:'20px',fontSize:'12px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
            <span style={{width:'12px',height:'12px',background:'#2e8fd2',display:'inline-block'}}></span>
            <span className="ft022">Solar Savings</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
            <span style={{width:'12px',height:'12px',background:'#535353',display:'inline-block'}}></span>
            <span className="ft022">Repayments</span>
          </div>
        </div>

        {/* 4 KPI Summary Figures */}
        <div style={{
          position: 'absolute',
          top: '700px',
          left: '140px',
          width: '640px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          rowGap: '28px',
          columnGap: '30px'
        }}>
          {/* Item 1: Quarterly Bill Savings */}
          <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
            <div style={{width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <svg width="48" height="52" viewBox="0 0 50 54" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 11L14 3H39L32 50H7L7 11Z" fill="#a5d8f3"/>
                <rect x="13" y="10" width="30" height="40" rx="2.5" fill="#2e8fd2"/>
                <path d="M32 2C32 2 35.5 2 35.5 5.5V18C35.5 20.5 33.5 22.5 31 22.5C28.5 22.5 26.5 20.5 26.5 18V8C26.5 6.8 27.4 5.8 28.6 5.8C29.8 5.8 30.8 6.8 30.8 8V18" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                <rect x="18" y="22" width="11" height="2.8" rx="1.4" fill="#ffffff"/>
                <rect x="18" y="28" width="11" height="2.8" rx="1.4" fill="#ffffff"/>
                <rect x="18" y="34" width="11" height="2.8" rx="1.4" fill="#ffffff"/>
                <text x="32" y="30" fill="#ffffff" fontSize="9.5" fontWeight="900" fontFamily="'Geist', sans-serif">₹</text>
              </svg>
            </div>
            <div>
              <div style={{fontSize: '34px', fontWeight: 700, color: '#000000', lineHeight: '36px', fontFamily: "'Geist', sans-serif"}}>
                ₹{fmt(quarterlySavings)}
              </div>
              <div style={{fontSize: '15px', fontWeight: 400, color: '#2e8fd2', letterSpacing: '0.2px', marginTop: '2px', textTransform: 'uppercase', lineHeight: '18px', fontFamily: "'Geist', sans-serif"}}>
                QUARTERLY<br/>BILL SAVINGS*
              </div>
            </div>
          </div>

          {/* Item 2: Savings Over 25 Years */}
          <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
            <div style={{width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <svg width="48" height="52" viewBox="0 0 48 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                <text x="24" y="42" textAnchor="middle" fill="#2e8fd2" fontSize="48" fontWeight="700" fontFamily="'Geist', 'Segoe UI', sans-serif">₹</text>
              </svg>
            </div>
            <div>
              <div style={{fontSize: '34px', fontWeight: 700, color: '#000000', lineHeight: '36px', fontFamily: "'Geist', sans-serif"}}>
                ₹{fmt(cumulative25Years)}
              </div>
              <div style={{fontSize: '15px', fontWeight: 400, color: '#2e8fd2', letterSpacing: '0.2px', marginTop: '2px', textTransform: 'uppercase', lineHeight: '18px', fontFamily: "'Geist', sans-serif"}}>
                SAVINGS OVER 25<br/>YEARS*
              </div>
            </div>
          </div>

          {/* Item 3: Payback Period */}
          <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
            <div style={{width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <svg width="48" height="48" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="25" cy="25" r="23" fill="#2e8fd2"/>
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
                  <line key={deg} x1="25" y1="5" x2="25" y2="7.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${deg} 25 25)`}/>
                ))}
                <circle cx="25" cy="25" r="2.2" fill="#ffffff"/>
                <line x1="25" y1="25" x2="16" y2="18" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round"/>
                <line x1="25" y1="25" x2="35" y2="15" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div style={{fontSize: '34px', fontWeight: 700, color: '#000000', lineHeight: '36px', fontFamily: "'Geist', sans-serif"}}>
                {paybackYears} years
              </div>
              <div style={{fontSize: '15px', fontWeight: 400, color: '#2e8fd2', letterSpacing: '0.2px', marginTop: '2px', textTransform: 'uppercase', lineHeight: '18px', fontFamily: "'Geist', sans-serif"}}>
                PAYBACK PERIOD*
              </div>
            </div>
          </div>

          {/* Item 4: Return On Investment */}
          <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
            <div style={{width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <svg width="48" height="48" viewBox="0 0 52 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M48 6L3 26L21 34L48 6Z" fill="#2e8fd2"/>
                <path d="M48 6L21 34L25 45L31 38L48 6Z" fill="#1d74a9"/>
                <path d="M21 34L25 45L27 36L21 34Z" fill="#155d88"/>
                <path d="M48 6L31 38L48 6Z" fill="#38a3eb"/>
              </svg>
            </div>
            <div>
              <div style={{fontSize: '34px', fontWeight: 700, color: '#000000', lineHeight: '36px', fontFamily: "'Geist', sans-serif"}}>
                {roiPct}%
              </div>
              <div style={{fontSize: '15px', fontWeight: 400, color: '#2e8fd2', letterSpacing: '0.2px', marginTop: '2px', textTransform: 'uppercase', lineHeight: '18px', fontFamily: "'Geist', sans-serif"}}>
                RETURN ON<br/>INVESTMENT*
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="ft039" style={{position:'absolute',top:'1012px',left:'138px',whiteSpace:'nowrap',color:'#64748b'}}>
          *Disclaimer: The savings shown above assume total production as mentioned in the performance estimate at an electricity<br/>
          rate of ₹{tariffRate.toFixed(2)} per kWh with solar export net-metering adjustments. Assuming direct usage and grid exports based on<br/>
          the approximate solar energy yield. These figures are indicative to give an approximation of savings over 25 years.
        </p>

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
