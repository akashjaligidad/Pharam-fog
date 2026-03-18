import React, { useState } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { prescriptionService } from '../services/api';

const PrescriptionUploader = ({ onUploadSuccess, userId }) => {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        setLoading(true);
        setError(null);

        try {
            const response = await prescriptionService.upload({
                prescription_text: text,
                user_id: userId
            });
            onUploadSuccess(response.data);
            setText('');
        } catch (err) {
            setError('Failed to process prescription. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} color="var(--primary)" />
                Upload Prescription
            </h3>
            <form onSubmit={handleSubmit}>
                <textarea
                    className="btn"
                    style={{
                        width: '100%',
                        minHeight: '150px',
                        background: '#f8fafc',
                        border: '1px solid var(--border)',
                        padding: '1rem',
                        marginBottom: '1rem',
                        resize: 'vertical',
                        fontWeight: '400'
                    }}
                    placeholder="Paste prescription text here (e.g., Warfarin 5mg daily, Aspirin 81mg daily)..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />

                {error && <p style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}

                <button
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'center' }}
                    disabled={loading || !text.trim()}
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                    {loading ? 'Analyzing...' : 'Extract & Analyze Drugs'}
                </button>
            </form>
        </div>
    );
};

export default PrescriptionUploader;
