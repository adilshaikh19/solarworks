import type { Model } from "../model";

export function SavingsGraph({ m }: { m: Model }) {
  const { currentYear, yearlySavingsList, roundedMaxYearlySaving } = m;

  return (
    <>
      {/* Graph: 25 Year Savings & Repayments Projection */}
      <div style={{position:'absolute',top:'338px',left:'112px',width:'670px',height:'255px'}}>
        <svg viewBox="0 0 670 210" style={{width:'100%',height:'100%',overflow:'visible'}}>
          {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
            const y = 180 - pct * 155;
            const val = Math.round(roundedMaxYearlySaving * pct);
            return (
              <g key={idx}>
                <line x1="45" y1={y} x2="650" y2={y} stroke="#e5e7eb" strokeDasharray="3 3" strokeWidth="1" />
                <text
                  x="38"
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  fill="#878787"
                  fontFamily="monospace"
                  fontWeight="600"
                >
                  ₹{val >= 100000 ? `${(val / 100000).toFixed(1)}L` : `${Math.round(val / 1000)}k`}
                </text>
              </g>
            );
          })}

          {yearlySavingsList.map((item, idx) => {
            const barW = 8;
            const spacing = 22.2;
            const x = 55 + idx * spacing;
            const savingsH = (item.savings / (roundedMaxYearlySaving || 1)) * 155;
            const savingsY = 180 - savingsH;
            const repaymentH = (item.repayment / (roundedMaxYearlySaving || 1)) * 155;
            const repaymentY = 180 - repaymentH;

            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={savingsY}
                  width={barW}
                  height={savingsH}
                  rx="1.5"
                  fill="#2e8fd2"
                />
                {item.repayment > 0 && (
                  <rect
                    x={x + barW + 1}
                    y={repaymentY}
                    width={barW}
                    height={repaymentH}
                    rx="1.5"
                    fill="#535353"
                  />
                )}
              </g>
            );
          })}

          {[0, 4, 8, 12, 16, 20, 24].map((idx) => {
            const x = 55 + idx * 22.2 + 8;
            const yr = yearlySavingsList[idx]?.year || (currentYear + idx);
            return (
              <text
                key={idx}
                x={x}
                y="198"
                textAnchor="middle"
                fontSize="10.5"
                fill="#878787"
                fontFamily="monospace"
                fontWeight="600"
              >
                {yr}
              </text>
            );
          })}
        </svg>
      </div>

    </>
  );
}
