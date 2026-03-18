const express = require('express');
const router = express.Router();
const multer = require('multer');
const Tesseract = require('tesseract.js');
const fs = require('fs');
const path = require('path');

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

/**
 * @route POST /api/extract
 * @desc Receive image file, run OCR, extract drug names, return results
 */
router.post('/', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;

    try {
        console.log('Running OCR on:', filePath);
        
        // 1. Run OCR using Tesseract.js
        const { data: { text } } = await Tesseract.recognize(
            filePath,
            'eng',
            { 
                logger: m => console.log(m) 
            }
        );

        console.log('OCR Complete. Extracted text:', text);

        // 2. Clean text and extract drugs
        const drugs = extractDrugsFromText(text);

        // 3. Cleanup: delete the uploaded file
        fs.unlinkSync(filePath);

        res.json({
            extractedText: text,
            drugs: drugs
        });

    } catch (err) {
        console.error('OCR Error:', err);
        // Cleanup on error
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ error: 'OCR processing failed' });
    }
});

/**
 * Simple logic to extract drug names from OCR text
 * In a real-world scenario, this would be more robust or call an AI service.
 */
function extractDrugsFromText(text) {
    if (!text) return [];

    // Split into lines
    const lines = text.split('\n');
    const detectedDrugs = [];

    // Common patterns in prescriptions:
    // "Tab [DrugName] [Dosage]"
    // "Cap [DrugName]"
    // "[DrugName] [Dosage]"
    // Example regex: /(?:Tab|Cap|Tablet|Capsule)?\s*([A-Z][a-z]+)/g
    
    // We'll use a more simple approach for now:
    // Filter lines that look like they contain drugs (starts with Tab/Cap or capitalized word)
    lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;

        // Clean common prefixes
        let cleanText = trimmed.replace(/^(Tab|Cap|Tablet|Capsule|Syp|Inj|T\.|C\.)\s+/i, '');
        
        // Extract the first word (likely the drug name)
        const parts = cleanText.split(/\s+/);
        if (parts.length > 0) {
            const potentialDrug = parts[0].replace(/[^a-zA-Z]/g, ''); // Remove numbers/punctuation
            if (potentialDrug.length > 3) {
                // capitalize first letter
                const formatted = potentialDrug.charAt(0).toUpperCase() + potentialDrug.slice(1).toLowerCase();
                if (!detectedDrugs.includes(formatted)) {
                    detectedDrugs.push(formatted);
                }
            }
        }
    });

    return detectedDrugs;
}

module.exports = router;
