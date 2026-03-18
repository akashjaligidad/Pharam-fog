const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const { extractDrugs, analyzeInteractions, checkInteractions } = require('../services/aiService');

/**
 * @route POST /api/analyze
 * @desc Receive patient info + prescription text, extract drugs, analyze interactions, return results
 */
router.post('/', async (req, res) => {
    const { prescriptionText, prescriptionImage, mimeType, userId } = req.body;

    if (!prescriptionText && !prescriptionImage) {
        return res.status(400).json({ error: 'Missing prescription data' });
    }

    try {
        // 1. Extract drug names from prescription text or image using AI
        const drugs = await extractDrugs(prescriptionText, prescriptionImage, mimeType);

        if (drugs.length === 0) {
            return res.json({
                patient: { name: req.body.patientName || 'Unknown Patient', age: req.body.age, bloodGroup: req.body.bloodGroup, weight: req.body.weight },
                drugs: [],
                riskLevel: 'Low',
                interactions: [],
                explanation: 'No drugs were detected.',
                recommendation: 'Please provide a valid prescription with drug names and dosages.'
            });
        }

        // 2. Hybrid Interaction Logic
        // First check the local dataset
        let interactionsFound = checkInteractions(drugs);
        let combinedResult = {
            patient: { name: req.body.patientName || 'Unknown Patient', age: req.body.age, bloodGroup: req.body.bloodGroup, weight: req.body.weight },
            drugs,
            interactions: interactionsFound,
            riskLevel: 'Low',
            explanation: '',
            recommendation: ''
        };

        if (interactionsFound.length > 0) {
            // Determine highest risk: High > Moderate > Low
            const riskPriority = { 'High': 3, 'Moderate': 2, 'Low': 1 };
            let highestRisk = 'Low';
            let maxPriority = 0;

            interactionsFound.forEach(int => {
                const p = riskPriority[int.risk_level] || 0;
                if (p > maxPriority) {
                    maxPriority = p;
                    highestRisk = int.risk_level;
                }
            });

            combinedResult.riskLevel = highestRisk;
            combinedResult.explanation = `Detected ${interactionsFound.length} known medicinal interaction(s) from our clinical dataset.`;
            combinedResult.recommendation = highestRisk === 'High' 
                ? 'CRITICAL: Dangerous interactions detected. Do not take these medications together without urgent medical consultation.'
                : 'Please review the interaction details and consult your physician.';
        } else {
            // 3. Fallback to AI analysis if nothing found in dataset
            const analysis = await analyzeInteractions(drugs);
            combinedResult.riskLevel = analysis.riskLevel || 'Low';
            combinedResult.interactions = analysis.interactions || [];
            combinedResult.explanation = analysis.explanation || 'Analyzed via AI clinical model.';
            combinedResult.recommendation = analysis.recommendation || 'Consult your physician for personalized advice.';
        }

        // 4. Store in Supabase if user is logged in
        if (userId) {
            // First create the prescription
            const { data: prescription, error: pError } = await supabase
                .from('prescriptions')
                .insert([{ 
                    user_id: userId, 
                    prescription_text: prescriptionText || 'Image uploaded',
                    patient_name: req.body.patientName || 'Unknown Patient',
                    patient_age: req.body.age ? parseInt(req.body.age) : null,
                    patient_blood_group: req.body.bloodGroup || null,
                    patient_weight: req.body.weight ? parseFloat(req.body.weight) : null
                }])
                .select()
                .single();

            if (pError) throw pError;

            // Then store Extracted Drugs
            const drugsToInsert = drugs.map(name => ({
                prescription_id: prescription.id,
                drug_name: name
            }));
            await supabase.from('drugs').insert(drugsToInsert);

            // Finally store Interaction Results
            if (combinedResult.interactions && combinedResult.interactions.length > 0) {
                const interactionsToInsert = combinedResult.interactions.map(int => ({
                    prescription_id: prescription.id,
                    drug_a: int.drug_a,
                    drug_b: int.drug_b,
                    interaction_description: int.explanation,
                    risk_level: int.risk_level || combinedResult.riskLevel
                }));
                await supabase.from('interaction_results').insert(interactionsToInsert);
            }
        }

        // 4. Return combined response
        res.json(combinedResult);
    } catch (err) {
        console.error('Error in analysis:', err.message);
        res.status(500).json({ error: 'Analysis failed. Please try again.' });
    }
});

/**
 * @route GET /api/analyze/history/:userId
 * @desc Return previous analyses for a user
 */
router.get('/history/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        const { data, error } = await supabase
            .from('prescriptions')
            .select(`
        id,
        prescription_text,
        patient_name,
        patient_age,
        patient_blood_group,
        patient_weight,
        created_at,
        drugs (drug_name),
        interaction_results (*)
      `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json(data);
    } catch (err) {
        console.error('Error fetching history:', err.message);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

module.exports = router;
