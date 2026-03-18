const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config({ quiet: true });

const prescriptionRoutes = require('./routes/prescription');
const analyzeRoutes = require('./routes/analyze');
const extractRoutes = require('./routes/extract');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

// Routes
app.use('/api/prescription', prescriptionRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/extract', extractRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Pharma-Fog Backend is running' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
