import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import RiskIndicator from '../components/RiskIndicator';
import InteractionTable from '../components/InteractionTable';
import RecommendationPanel from '../components/RecommendationPanel';
import { supabase } from '../supabaseClient';
import { analysisService, prescriptionService } from '../services/api';
import {
    Clock, AlertTriangle, CheckCircle, Upload, FileText, Loader2,
    User, Pill, Activity, Droplets, Weight, Heart, FlaskConical
} from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DashboardPage = () => {
    const [user, setUser] = useState(null);
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    // Patient info
    const [patientName, setPatientName] = useState('');
    const [age, setAge] = useState('');
    const [bloodGroup, setBloodGroup] = useState('');
    const [weight, setWeight] = useState('');

    // Prescription
    const [prescriptionFile, setPrescriptionFile] = useState(null);

    // Analysis
    const [loading, setLoading] = useState(false);
    const [extracting, setExtracting] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);
    const [extractedText, setExtractedText] = useState('');
    const [detectedDrugs, setDetectedDrugs] = useState('');

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
            if (user) fetchHistory(user.id);
        });
    }, []);

    const fetchHistory = async (userId) => {
        try {
            const response = await analysisService.getHistory(userId);
            setHistory(response.data || []);
        } catch (err) {
            console.error('Failed to fetch history:', err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = error => reject(error);
    });

    const handleExtract = async () => {
        if (!prescriptionFile) {
            setError('Please upload a prescription image first.');
            return;
        }

        setExtracting(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', prescriptionFile);
            
            const response = await prescriptionService.extract(formData);
            setExtractedText(response.data.extractedText);
            setDetectedDrugs(response.data.drugs.join(', '));
        } catch (err) {
            console.error('Extraction failed:', err);
            setError('Failed to extract drugs. You can still enter them manually.');
        } finally {
            setExtracting(false);
        }
    };

    const handleAnalyze = async (e) => {
        e.preventDefault();

        if (!prescriptionFile) {
            setError('Please upload a prescription image to analyze.');
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const base64Image = !detectedDrugs ? await toBase64(prescriptionFile) : null;
            
            const response = await analysisService.analyzeWithPatient({
                patientName: patientName || 'Unknown Patient',
                age: age ? parseInt(age) : null,
                bloodGroup: bloodGroup || null,
                weight: weight ? parseFloat(weight) : null,
                prescriptionText: detectedDrugs,
                prescriptionImage: base64Image,
                mimeType: prescriptionFile.type,
                userId: user?.id
            });
            setResult(response.data);
        } catch (err) {
            console.error('Analysis failed:', err);
            setError(err.response?.data?.error || 'Analysis failed. Please check that your backend server is running and try again.');
        } finally {
            setLoading(false);
        }
    };

    const getRiskColors = (level) => {
        switch (level) {
            case 'High': return { bg: '#fee2e2', text: '#ef4444', border: '#fca5a5' };
            case 'Moderate': return { bg: '#fef3c7', text: '#f59e0b', border: '#fcd34d' };
            default: return { bg: '#dcfce7', text: '#10b981', border: '#86efac' };
        }
    };

    return (
        <div className="dashboard-container">
            <Sidebar />
            <main className="main-content">
                {/* Header */}
                <header style={{ marginBottom: '2rem' }}>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={28} color="var(--primary)" />
                        Medical Dashboard
                    </h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Welcome back, {user?.email}
                    </p>
                </header>

                <form onSubmit={handleAnalyze}>
                    <div className="grid-2">
                        {/* ──── LEFT COLUMN ──── */}
                        <div>
                            {/* Patient Information Card */}
                            <div className="card">
                                <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <User size={20} color="var(--primary)" />
                                    Patient Information
                                </h3>

                                <div className="form-group">
                                    <label className="form-label">Patient Name</label>
                                    <input
                                        className="form-input"
                                        type="text"
                                        placeholder="e.g. John Doe"
                                        value={patientName}
                                        onChange={(e) => setPatientName(e.target.value)}
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Age</label>
                                        <input
                                            className="form-input"
                                            type="number"
                                            placeholder="e.g. 65"
                                            min="0"
                                            max="150"
                                            value={age}
                                            onChange={(e) => setAge(e.target.value)}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Blood Group</label>
                                        <select
                                            className="form-select"
                                            value={bloodGroup}
                                            onChange={(e) => setBloodGroup(e.target.value)}
                                        >
                                            <option value="">Select blood group</option>
                                            {BLOOD_GROUPS.map(bg => (
                                                <option key={bg} value={bg}>{bg}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Weight (kg)</label>
                                    <input
                                        className="form-input"
                                        type="number"
                                        placeholder="e.g. 72"
                                        min="0"
                                        step="0.1"
                                        value={weight}
                                        onChange={(e) => setWeight(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Prescription Input Card */}
                            <div className="card">
                                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <FileText size={20} color="var(--primary)" />
                                    Prescription Input
                                </h3>

                                <div className={`file-upload-zone ${prescriptionFile ? 'has-file' : ''}`}>
                                    <input
                                        type="file"
                                        accept=".pdf,.png,.jpg,.jpeg"
                                        onChange={(e) => setPrescriptionFile(e.target.files[0])}
                                    />
                                    {prescriptionFile ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            {prescriptionFile.type.startsWith('image/') ? (
                                                <img 
                                                    src={URL.createObjectURL(prescriptionFile)} 
                                                    alt="Preview" 
                                                    style={{ maxHeight: '150px', maxWidth: '100%', objectFit: 'contain', marginBottom: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }} 
                                                />
                                            ) : (
                                                <Upload size={28} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
                                            )}
                                            <p style={{ fontWeight: 600, color: 'var(--primary-dark)', textAlign: 'center', wordBreak: 'break-all' }}>
                                                {prescriptionFile.name}
                                            </p>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                {(prescriptionFile.size / 1024).toFixed(1)} KB
                                            </p>
                                        </div>
                                    ) : (
                                        <div>
                                            <Upload size={28} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                                            <p style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                                                Click or drag to upload prescription
                                            </p>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                Supports PDF, PNG, JPG
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {error && (
                                    <p style={{ color: 'var(--danger)', marginTop: '0.75rem', fontSize: '0.9rem', fontWeight: 500 }}>
                                        ⚠️ {error}
                                    </p>
                                )}

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                                        onClick={handleExtract}
                                        disabled={extracting || !prescriptionFile}
                                    >
                                        {extracting ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Extracting...
                                            </>
                                        ) : (
                                            <>
                                                <FlaskConical size={18} />
                                                Extract Drugs
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn-analyze"
                                        style={{ flex: 1 }}
                                        disabled={loading || !prescriptionFile}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={20} className="animate-spin" />
                                                Analyzing...
                                            </>
                                        ) : (
                                            <>
                                                <Activity size={20} />
                                                Analyze Now
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* OCR Results Area */}
                                {(extractedText || detectedDrugs) && (
                                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-light)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                                        <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <Pill size={16} color="var(--primary)" />
                                            Detected Drugs (Edit if needed)
                                        </h4>
                                        <textarea
                                            className="form-input"
                                            style={{ minHeight: '60px', marginBottom: '1rem', fontSize: '0.9rem' }}
                                            value={detectedDrugs}
                                            onChange={(e) => setDetectedDrugs(e.target.value)}
                                            placeholder="e.g. Warfarin, Aspirin"
                                        />
                                        
                                        <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <FileText size={16} color="var(--text-muted)" />
                                            Extracted Raw Text
                                        </h4>
                                        <div style={{ 
                                            maxHeight: '100px', 
                                            overflowY: 'auto', 
                                            fontSize: '0.8rem', 
                                            color: 'var(--text-muted)', 
                                            whiteSpace: 'pre-wrap',
                                            padding: '0.5rem',
                                            background: '#f8fafc',
                                            borderRadius: '4px',
                                            border: '1px solid #e2e8f0'
                                        }}>
                                            {extractedText}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ──── RIGHT COLUMN ──── */}
                        <div>
                            {/* Recent Analyses Card */}
                            <div className="card">
                                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Clock size={20} color="var(--primary)" />
                                    Recent Analyses
                                </h3>
                                {historyLoading ? (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading history...</p>
                                ) : history.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        {history.slice(0, 5).map((item) => (
                                            <div key={item.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                                                        {item.drugs?.map(d => d.drug_name).join(', ') || 'No drugs detected'}
                                                    </span>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                        {new Date(item.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                                                    {item.interaction_results?.length > 0 ? (
                                                        <span style={{ color: 'var(--danger)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                            <AlertTriangle size={14} /> {item.interaction_results.length} Conflicts Found
                                                        </span>
                                                    ) : (
                                                        <span style={{ color: 'var(--success)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                            <CheckCircle size={14} /> Safe
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No previous analyses found.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </form>

                {/* ──── ANALYSIS RESULTS ──── */}
                {result && (
                    <div style={{ marginTop: '2rem' }}>
                        <h2 className="section-heading">
                            <Activity size={22} color="var(--primary)" />
                            Analysis Results
                        </h2>

                        {/* Patient Summary */}
                        {result.patient && (
                            <div className="card">
                                <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <User size={18} color="var(--secondary)" />
                                    Patient Summary
                                </h4>
                                <div className="patient-summary">
                                    <div className="patient-stat">
                                        <div className="label">Name</div>
                                        <div className="value">{result.patient.name || '—'}</div>
                                    </div>
                                    <div className="patient-stat">
                                        <div className="label">Age</div>
                                        <div className="value">{result.patient.age ?? '—'}</div>
                                    </div>
                                    <div className="patient-stat">
                                        <div className="label">Blood Group</div>
                                        <div className="value">{result.patient.bloodGroup || '—'}</div>
                                    </div>
                                    <div className="patient-stat">
                                        <div className="label">Weight</div>
                                        <div className="value">{result.patient.weight ? `${result.patient.weight} kg` : '—'}</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Extracted Drugs */}
                        <div className="card">
                            <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Pill size={18} color="var(--primary)" />
                                Extracted Drugs ({result.drugs?.length || 0})
                            </h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {result.drugs?.length > 0 ? (
                                    result.drugs.map((drug, idx) => (
                                        <span key={idx} className="drug-tag">
                                            <Pill size={14} /> {drug}
                                        </span>
                                    ))
                                ) : (
                                    <p style={{ color: 'var(--text-muted)' }}>No drugs detected.</p>
                                )}
                            </div>
                        </div>

                        {/* Risk + Recommendation */}
                        <div className="grid-2">
                            <RiskIndicator riskLevel={result.riskLevel || 'Low'} />
                            <RecommendationPanel recommendation={result.recommendation} />
                        </div>

                        {/* Interaction Table */}
                        <h4 className="section-heading">
                            <AlertTriangle size={18} color="var(--warning)" />
                            Drug Interaction Details
                        </h4>
                        <InteractionTable interactions={result.interactions} />

                        {/* Medical Disclaimer */}
                        <div style={{
                            marginTop: '2rem',
                            padding: '1rem',
                            background: '#fff5f5',
                            border: '1px solid #feb2b2',
                            borderRadius: 'var(--radius)',
                            color: '#c53030',
                            fontSize: '0.85rem'
                        }}>
                            <strong>Medical Disclaimer:</strong> This analysis is generated by AI for informational purposes only.
                            It is NOT a substitute for professional medical advice, diagnosis, or treatment.
                            Always seek the advice of your physician or other qualified health provider.
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DashboardPage;
