export type Clause = { n: number; title: string; points: string[] };

export function englishClauses(companyDisplayName: string) {
  const firstClauses = [
    {
      n: 1,
      title: "Validity of Quotation",
      points: [
        "This Quotation shall remain valid for the validity period specified in the Quotation.",
        "Upon acceptance and payment by the Customer, it shall be treated as a confirmed Order.",
        "The Company may issue a revised quotation if material prices, government rules, DISCOM rules, or site conditions change.",
        "The rates stated in the Quotation shall apply only during its validity period.",
        "If the bank or Customer processes, approves, or relies on a loan against an expired Quotation, the Quotation shall be revised according to the new rates, applicable GST, government/DISCOM rules, and site conditions. Any responsibility arising from a loan processed or approved on an expired Quotation shall rest solely with the bank/Customer and not with the Company.",
      ],
    },
    {
      n: 2,
      title: "100% Advance Payment",
      points: [
        "The Customer must pay 100% of quotation amount in advance to confirm the Solar System Order.",
        "Material booking, installation, subsidy processing, and net-metering start only upon full receipt.",
        "On cancellation, actual costs for booking, transport, design, survey & restocking are deductible.",
        "Once material has been ordered or dispatched, advance amount is generally non-refundable.",
        "Company is not responsible if work is delayed or stopped due to customer payment or document delays.",
      ],
    },
    {
      n: 3,
      title: "Installation Timeline",
      points: [
        "Installation takes ~30 days (1 month) post full payment, required documents & site readiness.",
        "Delays may occur due to rain, material availability, DISCOM approvals, grid access or external factors.",
        "The Company shall not be liable for power saving loss or subsidy loss arising from such delays.",
      ],
    },
    {
      n: 4,
      title: "Subsidy Process and Assurance",
      points: [
        `${companyDisplayName} shall verify subsidy eligibility after checking documents and process the application.`,
        "Company shall assist with documents, portal application, and DISCOM procedures for subsidy.",
        "Where eligibility & documents are correct, Company shall make necessary efforts and follow up.",
        "Subsidy approval & credit are subject to MNRE/DISCOM rules; no fixed date/timeline is guaranteed.",
        "Company not responsible for subsidy delay/rejection caused by incorrect bank details or portal issues.",
        "Customer shall not withhold payment, cancel Order, or reduce system price due to subsidy delay.",
      ],
    },
    {
      n: 5,
      title: "Net Meter Responsibility",
      points: [
        "Company shall assist Customer with net-metering application, documentation & DISCOM coordination.",
        "Net meter approval & installation are subject to DISCOM / electricity department timeline.",
        "Company shall make reasonable efforts to complete net-metering at installation and handover.",
        `Post handover, ${companyDisplayName} is not responsible for meter failure, DISCOM fault or grid issue. Customer must contact DISCOM.`,
      ],
    },
    {
      n: 6,
      title: "Customer Responsibilities",
      points: [
        "Customer is property owner / has valid permission; roof, wiring & switchboard are safe and suitable.",
        "Company staff receive proper access for survey, installation, and inspection.",
        "Electricity bill, ID, property proof, bank details & subsidy docs provided accurately on time.",
        "Customer / authorised person present at site on installation day; failed visit incurs ₹2,000 charge.",
      ],
    },
    {
      n: 7,
      title: "Material Delivery and Inspection",
      points: [
        "Customer must check quantity, model, packing & visible damage immediately on arrival.",
        `Breakage/shortage must be reported in writing to delivery person & shared with ${companyDisplayName} via WhatsApp.`,
        "Material deemed in good condition if no written complaint raised at delivery or within 24 hours.",
        `${companyDisplayName} not liable for theft, fire, breakage, or mishandling after site delivery.`,
      ],
    },
  ];

  const secondClauses = [
    {
      n: 8,
      title: "Additional Work and Charges",
      points: [
        "Only work & material explicitly listed in Quotation are included.",
        "Roof repair, waterproofing, structure strengthening, civil work, extra cable or scaffolding charged extra.",
        "Customer informed of cost and approval taken before starting additional work.",
        "Statutory charges by electricity dept, society, or local authority payable by Customer.",
      ],
    },
    {
      n: 9,
      title: "System Performance",
      points: [
        "Solar generation depends on weather, dust, shading, tilt, and grid conditions.",
        "Generation, savings, ROI and payback figures in Quotation are estimates, not guarantees.",
        "Company not liable for reduced generation caused by trees, buildings, dust, or lack of maintenance.",
        "3D design, simulation and financial savings figures in Proposal are indicative only.",
      ],
    },
    {
      n: 10,
      title: "Warranty, Remaining Material & Termination",
      points: [
        "Workmanship warranty: 12 months from installation completion date.",
        `Hardware warranty per written policy of ${companyDisplayName}/manufacturer; verbal claims invalid.`,
        "Lightning, fire, theft, flood, voltage surge, unauthorised repair, or natural disaster excluded.",
        "Net meter warranty & replacement governed by DISCOM rules.",
        `Extra remaining material at site belongs to ${companyDisplayName} and may be collected.`,
        "Company may cancel Order on client breach or technical unfeasibility, deducting incurred costs.",
      ],
    },
    {
      n: 11,
      title: "Limitation of Liability",
      points: [
        "To extent permitted by law, Company is not liable for indirect loss, profit loss, or DISCOM delay.",
        "Company responsibility strictly limited to supply and installation scope in Quotation.",
        "Company not responsible for act, delay or failure of DISCOM, portal, manufacturer, or bank.",
      ],
    },
    {
      n: 12,
      title: "Privacy and Documents",
      points: [
        "Customer authorizes Company to use documents for installation, subsidy, net metering & warranty.",
        "Necessary information shared only with DISCOM, portal, manufacturers, and authorized installers.",
      ],
    },
    {
      n: 13,
      title: "Force Majeure",
      points: [
        "Company not responsible for delays caused by rain, flood, fire, pandemic, strike, govt order, DISCOM delay, transport problem, or events beyond reasonable control.",
      ],
    },
    {
      n: 14,
      title: "Governing Law & Jurisdiction",
      points: [
        "This Agreement shall be governed by laws of India. Any dispute subject exclusively to jurisdiction of local courts having jurisdiction over the registered company office.",
      ],
    },
    {
      n: 15,
      title: "Complaints and Dispute Resolution",
      points: [
        "Before making any complaint, claim, dispute, or legal proceeding, the Customer shall give written notice to the Company. The notice must include complete details of the issue, relevant documents, and available photographs/videos.",
        "The Company shall be allowed a minimum period of 15 working days from receipt of the notice to inspect the issue and provide a reasonable resolution.",
        "Where the Customer has not first provided written notice or given the Company a reasonable opportunity to inspect and resolve the issue, the Company shall not be responsible for matters that were not previously notified to it.",
        "If a complaint, claim, or case is found to be based on incorrect, incomplete, misleading, or false information provided by the Customer, or on matters beyond the Company’s control, the Customer shall bear the resulting costs and losses to the extent permitted by law.",
        "Nothing in this clause shall affect any Customer right that cannot be excluded or limited under applicable law.",
      ],
    },
  ];

  return { firstClauses, secondClauses };
}
