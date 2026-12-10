import { fmt } from "../fmt";
import type { Model } from "../model";

export function AcceptanceSummary({ m }: { m: Model }) {
  const { projectRefNo, capacityStr, centralSubsidy, stateSubsidy, msmeSubsidy, discountAmount, netPayableAmount, netEffectiveCost } = m;

  const totalSubsidies = (centralSubsidy || 0) + (stateSubsidy || 0) + (msmeSubsidy || 0);
  return (
    <>
        {/* Section 1: Agreed Commercial & Project Order Summary */}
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
            PROJECT &amp; COMMERCIAL ORDER SUMMARY
          </div>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', fontSize: '11px', background: '#f8fafc'}}>
            <div style={{padding: '7px 10px', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0'}}>
              <div style={{fontSize: '10px', color: '#64748b', fontWeight: 600}}>QUOTATION REF NO</div>
              <div style={{fontWeight: 800, color: '#0f172a', marginTop: '2px', fontSize: '11.5px'}}>{projectRefNo}</div>
            </div>
            <div style={{padding: '7px 10px', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0'}}>
              <div style={{fontSize: '10px', color: '#64748b', fontWeight: 600}}>SYSTEM CAPACITY</div>
              <div style={{fontWeight: 800, color: '#0284c7', marginTop: '2px', fontSize: '12px'}}>{capacityStr}</div>
            </div>
            <div style={{padding: '7px 10px', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0'}}>
              <div style={{fontSize: '10px', color: '#64748b', fontWeight: 600}}>NET INVOICE TOTAL</div>
              <div style={{fontWeight: 800, color: '#0f172a', marginTop: '2px', fontSize: '12px'}}>₹{fmt ? fmt(netPayableAmount) : netPayableAmount}</div>
            </div>
            <div style={{padding: '7px 10px', borderBottom: '1px solid #e2e8f0', background: '#ecfdf5'}}>
              <div style={{fontSize: '10px', color: '#166534', fontWeight: 600}}>NET EFFECTIVE COST</div>
              <div style={{fontWeight: 900, color: '#15803d', marginTop: '2px', fontSize: '12px'}}>₹{fmt ? fmt(netEffectiveCost) : netEffectiveCost}</div>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', fontSize: '11px', background: '#ffffff'}}>
            <div style={{padding: '6px 10px', borderRight: '1px solid #e2e8f0'}}>
              <span style={{color: '#64748b', fontWeight: 600}}>Total Subsidy / Govt Incentive:</span>
              <span style={{fontWeight: 700, color: '#16a34a', marginLeft: '6px'}}>₹{fmt ? fmt(totalSubsidies) : 0} /-</span>
            </div>
            <div style={{padding: '6px 10px'}}>
              <span style={{color: '#64748b', fontWeight: 600}}>Special Applied Discount:</span>
              <span style={{fontWeight: 700, color: '#0f172a', marginLeft: '6px'}}>₹{fmt ? fmt(discountAmount || 0) : 0} /-</span>
            </div>
          </div>
        </div>

    </>
  );
}
