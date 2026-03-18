const interactions = [
    {
        drugA: "Warfarin",
        drugB: "Aspirin",
        risk: "High",
        explanation: "Combined use significantly increases the risk of major gastric bleeding and other hemorrhagic complications.",
        recommendation: "Avoid combination if possible. If required, monitor PT/INR and signs of bleeding extremely closely."
    },
    {
        drugA: "Ibuprofen",
        drugB: "Aspirin",
        risk: "Moderate",
        explanation: "Ibuprofen can interfere with the anti-platelet effect of low-dose aspirin, potentially reducing its cardioprotective benefits.",
        recommendation: "Take Ibuprofen at least 8 hours before or 30 minutes after immediate-release aspirin."
    },
    {
        drugA: "Metformin",
        drugB: "Alcohol",
        risk: "High",
        explanation: "Alcohol increases the effect of metformin on lactate metabolism, significantly increasing the risk of life-threatening lactic acidosis.",
        recommendation: "Avoid excessive alcohol consumption while taking Metformin."
    },
    {
        drugA: "Atorvastatin",
        drugB: "Grapefruit",
        risk: "High",
        explanation: "Grapefruit juice inhibits the CYP3A4 enzyme, which breaks down Atorvastatin, leading to dangerously high blood levels of the drug.",
        recommendation: "Avoid consuming grapefruit or grapefruit juice while taking Atorvastatin."
    },
    {
        drugA: "Lisinopril",
        drugB: "Potassium Supplements",
        risk: "High",
        explanation: "Lisinopril can increase potassium levels. Combined with supplements, it may lead to hyperkalemia (dangerously high potassium).",
        recommendation: "Monitor potassium levels frequently. Consult physician before taking supplements."
    },
    {
        drugA: "Simvastatin",
        drugB: "Amlodipine",
        risk: "Moderate",
        explanation: "Amlodipine increases statin concentration, increasing risk of myopathy and rhabdomyolysis.",
        recommendation: "Simvastatin dose should not exceed 20mg when taken with amlodipine."
    },
    {
        drugA: "Atorvastatin",
        drugB: "Aspirin",
        risk: "Low",
        explanation: "Generally safe, but monitor for muscle pain or stomach irritation.",
        recommendation: "Take as prescribed."
    }
];

module.exports = { interactions };
