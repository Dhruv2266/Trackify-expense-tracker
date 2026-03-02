import React, { useState } from 'react';
import { Camera, X, Loader2, UploadCloud } from 'lucide-react';
import api from '../api';

const ReceiptScannerModal = ({ isOpen, onClose, onScanComplete }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setError('');
        }
    };

    const handleScan = async () => {
        if (!file) {
            setError('Please select an image first.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post('/scan-receipt', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            // response.data contains the JSON object from Gemini
            onScanComplete(response.data);
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || 'Failed to scan receipt. Ensure API Key is valid.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-darkCard w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-darkBorder transform transition-all">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-darkBorder">
                    <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                        <Camera className="text-brandAccent" /> AI Receipt Scanner
                    </h3>
                    <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                        Upload an image of your receipt. We'll use Gemini AI to automatically extract the vendor, amount, date, and category.
                    </p>

                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-center relative">
                        <input
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={handleFileChange}
                        />
                        {preview ? (
                            <img src={preview} alt="Receipt Preview" className="max-h-48 mx-auto object-contain rounded-lg shadow-sm" />
                        ) : (
                            <div className="flex flex-col items-center text-gray-500">
                                <UploadCloud size={48} className="mb-2 text-gray-400" />
                                <span className="font-medium">Click or drag image to upload</span>
                                <span className="text-xs mt-1">Supports JPG, PNG</span>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">
                            {error}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 bg-gray-50 dark:bg-darkBg border-t border-gray-100 dark:border-darkBorder flex justify-end gap-3">
                    <button onClick={onClose} className="btn-secondary" disabled={loading}>
                        Cancel
                    </button>
                    <button
                        onClick={handleScan}
                        className="btn-primary flex items-center gap-2"
                        disabled={loading || !file}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" /> Scanning...
                            </>
                        ) : (
                            'Scan Receipt'
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ReceiptScannerModal;
