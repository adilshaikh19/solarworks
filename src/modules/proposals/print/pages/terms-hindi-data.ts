export type Clause = { n: number; title: string; points: string[] };

export function hindiClauses(companyDisplayName: string) {
  const firstClauses = [
    {
      n: 1,
      title: "Quotation की वैधता",
      points: [
        "यह Quotation जारी होने की तारीख से Quotation में दी गई validity period तक मान्य है।",
        "ग्राहक की स्वीकृति और भुगतान के बाद यह एक पक्का Order माना जाएगा।",
        "सामग्री के दाम, सरकारी नियम, DISCOM नियम या site condition बदलने पर कंपनी revised quotation दे सकती है।",
        "Quotation में दर्शाई गई rates केवल Quotation की validity period तक ही लागू होंगी।",
        "Quotation expire होने के बाद bank या customer द्वारा उसी quotation पर कोई loan, approval या processing की जाती है, तो quotation नए rates, लागू GST, सरकारी/DISCOM नियमों तथा site condition के अनुसार revise किया जाएगा। Expired quotation पर bank द्वारा loan process या approve करने की जिम्मेदारी केवल bank/customer की होगी; कंपनी की नहीं होगी।",
      ],
    },
    {
      n: 2,
      title: "100% Advance Payment",
      points: [
        "Solar System का Order confirm करने के लिए ग्राहक को Quotation की 100% राशि advance में जमा करनी होगी।",
        "पूरा payment मिलने के बाद ही material booking, system installation, subsidy और net-metering की प्रक्रिया शुरू होगी।",
        "भुगतान के बाद ग्राहक Order cancel करता है, तो कंपनी material booking, transport, design, survey, restocking और अन्य वास्तविक खर्च काट सकती है।",
        "अगर material order/dispatch हो चुका है, तो advance सामान्यतः refundable नहीं होगा।",
        "ग्राहक के किसी बकाया भुगतान, document delay या गलत जानकारी के कारण काम रुकने पर कंपनी जिम्मेदार नहीं होगी।",
      ],
    },
    {
      n: 3,
      title: "Installation का समय",
      points: [
        "पूरा payment, जरूरी documents और site readiness मिलने के बाद installation में लगभग 30 दिन (1 महीना) लग सकता है।",
        "बारिश, material availability, DISCOM approval, site problem, बिजली विभाग की प्रक्रिया या अन्य बाहरी कारणों से देरी हो सकती है।",
        "ऐसी देरी के लिए कंपनी किसी bill saving loss, subsidy loss या अन्य नुकसान की जिम्मेदार नहीं होगी।",
      ],
    },
    {
      n: 4,
      title: "Subsidy की प्रक्रिया एवं आश्वासन",
      points: [
        `${companyDisplayName} ग्राहक के documents देखकर subsidy eligibility verify करेगा और documents सही एवं पूरे होने पर subsidy application की प्रक्रिया कराएगा।`,
        "कंपनी ग्राहक को subsidy के लिए आवश्यक documents, application, portal process और DISCOM-related प्रक्रिया में सहायता देगी।",
        "ग्राहक की eligibility, documents और site details सही होने पर कंपनी subsidy claim को पूरा कराने के लिए आवश्यक प्रयास और follow-up करेगी।",
        "Subsidy की स्वीकृति, राशि तथा बैंक खाते में credit होना MNRE, DISCOM और सरकारी नियमों पर निर्भर है। इसलिए subsidy आने की कोई निश्चित तारीख/समय-सीमा नहीं दी जाती।",
        "गलत bank details, गलत/अधूरे documents, eligibility issue, portal issue, DISCOM objection या सरकारी नियम बदलने की स्थिति में subsidy delay अथवा rejection के लिए कंपनी जिम्मेदार नहीं होगी।",
        "Subsidy मिलने में देरी के कारण ग्राहक payment रोक, order cancel या system का मूल्य कम नहीं कर सकता।",
      ],
    },
    {
      n: 5,
      title: "Net Meter की जिम्मेदारी",
      points: [
        "कंपनी ग्राहक की ओर से Net Metering application, documentation और DISCOM coordination में सहायता करेगी।",
        "Net Meter लगवाने की प्रक्रिया संबंधित बिजली विभाग/DISCOM की approval और timeline पर निर्भर है।",
        "कंपनी installation और handover के समय Net Metering process पूरा करवाने का प्रयास करेगी।",
        `Installation/handover के बाद Net Meter खराब होना, reading issue, meter communication problem, DISCOM fault, grid fault, voltage fluctuation या meter replacement की जिम्मेदारी ${companyDisplayName} की नहीं होगी।`,
        "बाद में Net Meter में किसी खराबी की स्थिति में ग्राहक को DISCOM/बिजली विभाग से संपर्क करना होगा। कंपनी सहायता कर सकती है, लेकिन इसकी कोई बाध्यकारी जिम्मेदारी नहीं होगी।",
      ],
    },
    {
      n: 6,
      title: "ग्राहक की जिम्मेदारी",
      points: [
        "ग्राहक property का मालिक है या उसके पास installation की वैध अनुमति है; roof, wiring, switchboard और access सुरक्षित एवं installation के लिए उपयुक्त हैं।",
        "site survey, installation और inspection के लिए company staff को उचित access मिलेगा।",
        "बिजली बिल, ID proof, property proof, bank details और subsidy/DISCOM के सभी documents समय पर दिए जाएँगे।",
        "ग्राहक द्वारा दी गई सभी जानकारी सही, पूरी और वास्तविक है। गलत जानकारी के कारण होने वाली देरी, जुर्माना, नुकसान या अतिरिक्त खर्च ग्राहक द्वारा देय होगा।",
        "installation के दिन ग्राहक या उसका अधिकृत व्यक्ति site पर उपलब्ध रहेगा; visit खराब होने पर ₹2,000 प्रति visit या वास्तविक खर्च देय होगा।",
      ],
    },
    {
      n: 7,
      title: "Material Delivery एवं Inspection",
      points: [
        "Material ग्राहक के घर/site पर पहुँचने पर ग्राहक या उसका authorised person उसी समय सभी सामान की quantity, model, packing और visible damage अच्छी तरह check करेगा।",
        `किसी भी टूट-फूट, कमी या damage की जानकारी delivery के समय delivery person को लिखित में देनी होगी और clear फोटो/वीडियो के साथ ${companyDisplayName} को तुरंत WhatsApp पर भेजना होगा।`,
        "Delivery के समय material receive/accept करने के बाद, या 24 घंटे के भीतर कोई written complaint न देने पर, material को सही condition में प्राप्त माना जाएगा।",
        `Material receive होने के बाद ग्राहक की site पर होने वाली चोरी, टूट-फूट, पानी, आग, गलत handling, shifting या किसी अन्य नुकसान के लिए ${companyDisplayName} की कोई जिम्मेदारी नहीं होगी।`,
      ],
    },
  ];

  const secondClauses = [
    {
      n: 8,
      title: "अतिरिक्त कार्य एवं शुल्क",
      points: [
        "Quotation में केवल लिखे हुए काम और material शामिल हैं।",
        "Roof repair, waterproofing, structure strengthening, old wiring replacement, earthing upgrade, civil work, extra cable, scaffolding या special access जैसे काम अतिरिक्त शुल्क पर होंगे।",
        "अतिरिक्त काम शुरू करने से पहले ग्राहक को लागत बताकर अनुमति ली जाएगी।",
        "बिजली विभाग, society, local authority या किसी third party द्वारा लगाए गए अतिरिक्त शुल्क ग्राहक द्वारा देय होंगे।",
      ],
    },
    {
      n: 9,
      title: "System Performance",
      points: [
        "Solar generation और बिजली बचत मौसम, धूल, shading, तापमान, roof direction, बिजली की खपत और grid condition पर निर्भर करती है।",
        "Quotation में दी गई generation, saving, ROI और payback period केवल अनुमान हैं; इन्हें guarantee नहीं माना जाएगा।",
        "पेड़, पास की building, नई construction, धूल या maintenance की कमी से generation कम होने पर कंपनी जिम्मेदार नहीं होगी।",
        "Proposal में दिए गए design, 3D image, generation calculation और financial saving figures indicative हैं; actual site result अलग हो सकता है।",
      ],
    },
    {
      n: 10,
      title: "Warranty, Extra Material एवं Order Termination",
      points: [
        "Installation workmanship warranty: 12 महीने, installation completion date से।",
        `Solar panels, inverter, battery और अन्य products की warranty ${companyDisplayName}/Manufacturer की लागू लिखित warranty policy अनुसार होगी।`,
        "Lightning, fire, theft, flood, voltage fluctuation, grid issue, pest damage, unauthorised repair या प्राकृतिक आपदा warranty में शामिल नहीं होंगे।",
        "Net Meter की warranty, repair या replacement संबंधित DISCOM/बिजली विभाग के नियमों अनुसार होगी।",
        `Installation के बाद site पर बचा हुआ extra material ${companyDisplayName} का सामान होगा और ${companyDisplayName} का authorised representative इसे वापस ले सकता है। ग्राहक केवल Quotation में लिखे material और quantity का ही हकदार होगा।`,
        "ग्राहक गलत जानकारी दे, payment में देरी करे, access न दे या terms का उल्लंघन करे तो कंपनी Order रोक या cancel कर सकती है व वास्तविक खर्च काट सकती है।",
      ],
    },
    {
      n: 11,
      title: "Liability की सीमा",
      points: [
        "लागू कानून की अनुमति अनुसार, कंपनी indirect loss, profit loss, subsidy delay, saving loss या DISCOM delay के लिए जिम्मेदार नहीं होगी।",
        "कंपनी की जिम्मेदारी केवल Quotation में लिखे supply और installation work तक सीमित होगी।",
        "कंपनी DISCOM, manufacturer, government portal, bank या third party failure के लिए जिम्मेदार नहीं होगी।",
      ],
    },
    {
      n: 12,
      title: "Privacy एवं Documents",
      points: [
        "ग्राहक कंपनी को installation, subsidy, net metering, warranty और सरकारी प्रक्रिया हेतु documents व जानकारी उपयोग करने की अनुमति देता है।",
        "आवश्यक जानकारी केवल DISCOM, government department, manufacturer व authorised partners से साझा होगी।",
      ],
    },
    {
      n: 13,
      title: "Force Majeure (अनपेक्षित परिस्थितियां)",
      points: [
        "बारिश, बाढ़, आग, महामारी, हड़ताल, सरकारी आदेश, DISCOM delay, transport problem, material shortage या कंपनी के नियंत्रण से बाहर किसी भी कारण से देरी होने पर कंपनी जिम्मेदार नहीं होगी।",
      ],
    },
    {
      n: 14,
      title: "कानून एवं क्षेत्राधिकार",
      points: [
        "यह Agreement भारत के कानूनों अनुसार लागू होगा। किसी भी कानूनी विवाद हेतु केवल कंपनी के पंजीकृत कार्यालय के क्षेत्राधिकार वाले न्यायालय मान्य होंगे।",
      ],
    },
    {
      n: 15,
      title: "शिकायत एवं विवाद समाधान",
      points: [
        "ग्राहक किसी भी शिकायत, claim, dispute या legal proceeding से पहले कंपनी को लिखित notice देगा। Notice में समस्या का पूरा विवरण, संबंधित documents तथा उपलब्ध फोटो/वीडियो शामिल होना आवश्यक होगा।",
        "कंपनी को शिकायत की जाँच करने और उचित समाधान देने के लिए notice प्राप्त होने की तारीख से कम-से-कम 15 कार्य दिवस का समय दिया जाएगा।",
        "कंपनी को पहले लिखित सूचना एवं समस्या के निरीक्षण/समाधान का उचित अवसर दिए बिना की गई शिकायत, claim या legal action के संबंध में कंपनी उन तथ्यों के लिए जिम्मेदार नहीं होगी जिनकी जानकारी ग्राहक ने कंपनी को पहले नहीं दी थी।",
        "यदि शिकायत, claim या case ग्राहक द्वारा दी गई गलत, अधूरी, भ्रामक या झूठी जानकारी अथवा कंपनी के नियंत्रण से बाहर के कारणों पर आधारित पाया जाता है, तो कानून द्वारा अनुमत सीमा तक उससे उत्पन्न खर्च और नुकसान ग्राहक द्वारा वहन किए जाएँगे।",
        "यह clause ग्राहक के उन अधिकारों को प्रभावित नहीं करेगा जिन्हें लागू कानून के अंतर्गत हटाया या सीमित नहीं किया जा सकता।",
      ],
    },
  ];

  return { firstClauses, secondClauses };
}
