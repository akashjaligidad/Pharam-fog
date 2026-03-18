const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const { extractDrugs } = require('../services/aiService');

/**
 * @route POST /api/prescription
 * @desc Upload prescription text or image (currently text only implementation)
 */
router.post('/', async (req, res) => {
    const { prescription_text, user_id } = req.body;

    if (!prescription_text || !user_id) {
        return res.status(400).json({ error: 'Missing prescription text or user ID' });
    }

    try {
        // 1. Store the raw prescription
        const { data: prescription, error: pError } = await supabase
            .from('prescriptions')
            .insert([{ user_id, prescription_text }])
            .select()
            .single();

        if (pError) throw pError;

        // 2. AI extract drugs
        const drugs = await extractDrugs(prescription_text);

        // 3. Store extracted drugs
        if (drugs.length > 0) {
            const drugsToInsert = drugs.map(name => ({
                prescription_id: prescription.id,
                drug_name: name
            }));
            await supabase.from('drugs').insert(drugsToInsert);
        }

        res.json({
            message: 'Prescription processed successfully',
            id: prescription.id,
            extracted_drugs: drugs
        });
    } catch (err) {
        console.error('Error processing prescription:', err.message);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;
