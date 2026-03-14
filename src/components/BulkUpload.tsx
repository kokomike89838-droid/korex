import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Loader2, AlertCircle, Play, CheckCircle2, XCircle, Download } from 'lucide-react';
import { findCeo, CeoData } from '../lib/gemini';
import { motion } from 'motion/react';

interface ProcessedRow {
  id: string;
  originalFirstName: string;
  email: string;
  ceoData?: CeoData;
  status: 'pending' | 'processing' | 'completed' | 'error';
}

export function BulkUpload() {
  const [rows, setRows] = useState<ProcessedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        const processed: ProcessedRow[] = data.map((row: any, index: number) => {
          const keys = Object.keys(row);
          const emailKey = keys.find(k => k.toLowerCase().includes('email'));
          const firstNameKey = keys.find(k => k.toLowerCase().includes('first') || k.toLowerCase() === 'name');

          return {
            id: `row-${index}`,
            email: emailKey ? row[emailKey] : '',
            originalFirstName: firstNameKey ? row[firstNameKey] : '',
            status: 'pending'
          };
        }).filter(r => r.email); // Only keep rows that have an email

        if (processed.length === 0) {
          setError("No valid emails found in the uploaded file. Please ensure there is an 'Email' column.");
        } else {
          setRows(processed);
          setError(null);
        }
      } catch (err) {
        setError("Failed to parse the Excel file. Please ensure it's a valid .xlsx or .csv file.");
      }
    };
    reader.readAsBinaryString(file);
    
    // Reset input so the same file can be uploaded again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadExcel = () => {
    const exportData = rows.map(row => ({
      'Original Email': row.email,
      'Original First Name': row.originalFirstName,
      'Company Name': row.ceoData?.companyName || '',
      'CEO Full Name': row.ceoData?.ceoFullName || '',
      'CEO First Name': row.ceoData?.ceoFirstName || '',
      'Industry': row.ceoData?.industry || '',
      'CEO LinkedIn': row.ceoData?.linkedin || '',
      'CEO Email': row.ceoData?.email || '',
      'Status': row.status === 'completed' ? (row.ceoData?.error ? 'Not Found' : 'Success') : row.status
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "CEO Results");
    XLSX.writeFile(wb, "Korex_CEO_Results.xlsx");
  };

  const processRows = async () => {
    setIsProcessing(true);
    
    const BATCH_SIZE = 5; // Process 5 rows at a time
    
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE);
      const batchIndices = batch.map((_, idx) => i + idx);
      
      // Mark batch as processing
      setRows(current => 
        current.map((r, idx) => 
          batchIndices.includes(idx) && r.status !== 'completed' 
            ? { ...r, status: 'processing' } 
            : r
        )
      );

      // Process batch in parallel
      await Promise.all(
        batchIndices.map(async (idx) => {
          if (rows[idx].status === 'completed') return;
          
          try {
            const email = rows[idx].email;
            const domain = email.split('@')[1];
            
            if (domain) {
              const ceoData = await findCeo(domain);
              setRows(current => 
                current.map((r, rIdx) => rIdx === idx ? { ...r, ceoData, status: 'completed' } : r)
              );
            } else {
              setRows(current => 
                current.map((r, rIdx) => rIdx === idx ? { ...r, status: 'error' } : r)
              );
            }
          } catch (err) {
            setRows(current => 
              current.map((r, rIdx) => rIdx === idx ? { ...r, status: 'error' } : r)
            );
          }
        })
      );
      
      // Small delay between batches to avoid rate limits
      if (i + BATCH_SIZE < rows.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    setIsProcessing(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden mb-8">
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileSpreadsheet className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Bulk Process via Excel</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-lg mx-auto">
            Upload an .xlsx file containing "First Name" and "Email" columns. We'll extract the domain from the email and find the CEO for each company.
          </p>
          
          <div className="flex justify-center">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleFileUpload}
              className="hidden"
              ref={fileInputRef}
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer inline-flex items-center px-6 py-3 bg-white dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl text-slate-700 dark:text-slate-300 font-medium transition-colors"
            >
              <Upload className="w-5 h-5 mr-2" />
              Select Excel File
            </label>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl flex items-center justify-center text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}
        </div>
      </div>

      {rows.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Extracted Data ({rows.length} rows)
            </h3>
            <div className="flex items-center space-x-3">
              <button
                onClick={downloadExcel}
                disabled={isProcessing || rows.length === 0}
                className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-700 dark:text-slate-300 font-medium rounded-lg transition-colors flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </button>
              <button
                onClick={processRows}
                disabled={isProcessing || rows.every(r => r.status === 'completed')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-medium rounded-lg transition-colors flex items-center"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Find CEOs
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row) => (
              <motion.div 
                key={row.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-3">
                    {/* 1. Email */}
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">Email:</span>
                      <span className="text-base font-semibold text-slate-900 dark:text-white">{row.email}</span>
                    </div>
                    
                    {/* 2. CEO Name */}
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">CEO Name:</span>
                      <span className="text-base text-slate-800 dark:text-slate-200">
                        {row.status === 'processing' ? (
                          <span className="flex items-center text-blue-500 text-sm"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Searching...</span>
                        ) : row.ceoData?.error ? (
                          <span className="text-red-500 text-sm">Not found</span>
                        ) : row.ceoData?.ceoFullName ? (
                          <span className="font-medium text-blue-600 dark:text-blue-400">{row.ceoData.ceoFullName}</span>
                        ) : (
                          <span className="text-slate-400 italic text-sm">Pending</span>
                        )}
                      </span>
                    </div>

                    {/* 3. First Name */}
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-24">First Name:</span>
                      <span className="text-base text-slate-700 dark:text-slate-300">{row.originalFirstName || <span className="text-slate-400 italic text-sm">Not provided</span>}</span>
                    </div>
                    
                    {/* Extra Info (Company) */}
                    {row.ceoData?.companyName && !row.ceoData.error && (
                      <div className="flex items-center pt-2">
                        <span className="text-xs font-medium text-slate-400 w-24">Company:</span>
                        <span className="text-xs text-slate-500">{row.ceoData.companyName}</span>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    {row.status === 'completed' && !row.ceoData?.error && <CheckCircle2 className="w-6 h-6 text-green-500" />}
                    {row.status === 'completed' && row.ceoData?.error && <XCircle className="w-6 h-6 text-red-500" />}
                    {row.status === 'error' && <XCircle className="w-6 h-6 text-red-500" />}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
