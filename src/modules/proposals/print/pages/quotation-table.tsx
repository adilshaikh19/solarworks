import { fmt } from "../fmt";
import type { Model } from "../model";

export function QuotationTable({ m }: { m: Model }) {
  const { capacityStr, centralSubsidy, stateSubsidy, msmeSubsidyPercent, msmeSubsidy, discountAmount, ratePerWattVal, taxRateVal, basePlantValue, gstPlantValue, grossPlantValue, rateWithGst, netPayableAmount, netEffectiveCost } = m;

  return (
    <>
        {/* Section 1: Financial Analysis Table matching Payment Terms style */}
        <div style={{border:'1px solid #9ca3af',borderRadius:'2px',overflow:'hidden',background:'#ffffff'}}>
          <div style={{background:'#dbeafe',fontSize:'11px',fontWeight:800,color:'#0f172a',padding:'6px 12px',borderBottom:'1px solid #9ca3af',letterSpacing:'0.3px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span>FINANCIAL ANALYSIS OF {capacityStr.toUpperCase()}</span>
            <span style={{fontSize:'10.5px',fontWeight:700,color:'#1e40af'}}>Turnkey EPC Quote</span>
          </div>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:'11.5px'}}>
            <thead>
              <tr style={{borderBottom:'1px solid #9ca3af',textAlign:'left'}}>
                <th style={{padding:'6px 12px',fontWeight:800,color:'#0f172a'}}>Particulars</th>
                <th style={{padding:'6px 8px',fontWeight:800,color:'#0f172a',width:'70px',textAlign:'center'}}>Unit</th>
                <th style={{padding:'6px 12px',fontWeight:800,color:'#0f172a',width:'165px',textAlign:'right'}}>Payable Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                <td style={{padding:'6px 12px',color:'#0f172a',fontWeight:600}}>
                  Cost of {capacityStr} Solar Power Plant <b>(Basic ₹{ratePerWattVal}/W)</b>
                </td>
                <td style={{padding:'6px 8px',textAlign:'center',color:'#0f172a',fontWeight:600}}>INR</td>
                <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#0f172a'}}>₹{fmt(basePlantValue)}</td>
              </tr>
              <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                <td style={{padding:'6px 12px',color:'#0f172a',fontWeight:600}}>
                  Goods &amp; Services Tax (GST @ {taxRateVal}%)
                </td>
                <td style={{padding:'6px 8px',textAlign:'center',color:'#0f172a',fontWeight:600}}>INR</td>
                <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#0f172a'}}>
                  ₹{Number(gstPlantValue || 0).toLocaleString("en-IN", {minimumFractionDigits:2, maximumFractionDigits:2})}
                </td>
              </tr>
              <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                <td style={{padding:'6px 12px',color:'#0f172a',fontWeight:600}}>
                  Total System Price ({taxRateVal}% GST Included @ ₹{rateWithGst}/W)
                </td>
                <td style={{padding:'6px 8px',textAlign:'center',color:'#0f172a',fontWeight:600}}>INR</td>
                <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#0f172a'}}>
                  ₹{Number(grossPlantValue || 0).toLocaleString("en-IN", {minimumFractionDigits:2, maximumFractionDigits:2})}
                </td>
              </tr>
              {discountAmount > 0 && (
                <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                  <td style={{padding:'6px 12px',color:'#dc2626',fontWeight:700}}>
                    Special Discount
                  </td>
                  <td style={{padding:'6px 8px',textAlign:'center',color:'#dc2626',fontWeight:600}}>INR</td>
                  <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#dc2626'}}>- ₹{fmt(discountAmount)}</td>
                </tr>
              )}
              <tr style={{borderBottom:'1px solid #9ca3af',background:'#f8fafc'}}>
                <td style={{padding:'6.5px 12px',color:'#0f172a',fontWeight:800}}>
                  NET PAYABLE AMOUNT TO COMPANY (INVOICE TOTAL)
                </td>
                <td style={{padding:'6.5px 8px',textAlign:'center',color:'#0f172a',fontWeight:800}}>INR</td>
                <td style={{padding:'6.5px 12px',textAlign:'right',fontWeight:800,color:'#0f172a'}}>
                  ₹{fmt(netPayableAmount)}
                </td>
              </tr>
              <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                <td style={{padding:'6px 12px',color:'#059669',fontWeight:700}}>
                  Central PM Surya Ghar CFA Subsidy (DBT to Bank)
                </td>
                <td style={{padding:'6px 8px',textAlign:'center',color:'#059669',fontWeight:600}}>INR</td>
                <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#059669'}}>
                  {centralSubsidy > 0 ? `- ₹${fmt(centralSubsidy)}` : "₹0"}
                </td>
              </tr>
              <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                <td style={{padding:'6px 12px',color:'#059669',fontWeight:700}}>
                  State Govt. SFA Subsidy (DBT to Bank)
                </td>
                <td style={{padding:'6px 8px',textAlign:'center',color:'#059669',fontWeight:600}}>INR</td>
                <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#059669'}}>
                  {stateSubsidy > 0 ? `- ₹${fmt(stateSubsidy)}` : "₹0"}
                </td>
              </tr>
              {msmeSubsidy > 0 && (
                <tr style={{borderBottom:'1px solid #e5e7eb'}}>
                  <td style={{padding:'6px 12px',color:'#059669',fontWeight:700}}>
                    MSME Scheme Subsidy ({msmeSubsidyPercent}% DBT)
                  </td>
                  <td style={{padding:'6px 8px',textAlign:'center',color:'#059669',fontWeight:600}}>INR</td>
                  <td style={{padding:'6px 12px',textAlign:'right',fontWeight:700,color:'#059669'}}>
                    - ₹{fmt(msmeSubsidy)}
                  </td>
                </tr>
              )}
              <tr style={{background:'#f8fafc'}}>
                <td style={{padding:'7.5px 12px',color:'#0f172a',fontWeight:800}}>
                  NET EFFECTIVE COST TO CUSTOMER (AFTER DBT)
                </td>
                <td style={{padding:'7.5px 8px',textAlign:'center',color:'#0f172a',fontWeight:800}}>INR</td>
                <td style={{padding:'7.5px 12px',textAlign:'right',fontWeight:900,color:'#0f172a',fontSize:'12.5px'}}>
                  ₹{fmt(netEffectiveCost)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
    </>
  );
}
