import React from 'react';
import { VerificationResult } from '../types';
import { CheckCircle, XCircle, AlertTriangle, ShieldCheck, ShieldAlert, ScanLine, QrCode } from 'lucide-react';

interface AnalysisResultProps {
  result: VerificationResult;
  onReset: () => void;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ result, onReset }) => {
  const isPass = result.isReal;
  const scoreColor = result.confidenceScore > 85 ? 'text-emerald-400' : result.confidenceScore > 50 ? 'text-yellow-400' : 'text-red-400';
  const borderColor = isPass ? 'border-emerald-500' : 'border-red-500';
  const bgGradient = isPass 
    ? 'bg-gradient-to-b from-emerald-950/30 to-slate-900' 
    : 'bg-gradient-to-b from-red-950/30 to-slate-900';

  return (
    <div className={`w-full max-w-2xl mx-auto p-6 rounded-2xl border ${borderColor} ${bgGradient} shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700`}>
      
      {/* Header Badge */}
      <div className="flex flex-col items-center justify-center mb-8">
        {isPass ? (
          <div className="relative">
            <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20 rounded-full"></div>
            <ShieldCheck className="w-20 h-20 text-emerald-400 relative z-10" />
          </div>
        ) : (
          <div className="relative">
             <div className="absolute inset-0 bg-red-500 blur-xl opacity-20 rounded-full"></div>
            <ShieldAlert className="w-20 h-20 text-red-500 relative z-10" />
          </div>
        )}
        <h2 className={`text-3xl font-bold mt-4 ${isPass ? 'text-emerald-100' : 'text-red-100'}`}>
          {isPass ? 'AUTHENTIC' : 'POTENTIAL FORGERY'}
        </h2>
        <div className={`text-sm font-mono mt-1 ${scoreColor}`}>
          Confidence: {result.confidenceScore}%
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-slate-800/50 rounded-lg p-4 mb-6 border border-slate-700">
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Analysis Summary</h3>
        <p className="text-slate-200 text-sm leading-relaxed">{result.summary}</p>
        
        {result.flaggedIssues.length > 0 && (
           <div className="mt-3 pt-3 border-t border-slate-700/50">
             <h4 className="text-red-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                <AlertTriangle className="w-3 h-3" /> Flagged Issues
             </h4>
             <ul className="list-disc list-inside text-xs text-red-200/80 space-y-1">
               {result.flaggedIssues.map((issue, idx) => (
                 <li key={idx}>{issue}</li>
               ))}
             </ul>
           </div>
        )}
      </div>

      {/* Comparison Grid */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* Visual Data */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
          <div className="flex items-center gap-2 mb-3">
             <ScanLine className="w-4 h-4 text-blue-400" />
             <h3 className="text-blue-200 font-bold text-sm">Visual Extracted Data</h3>
          </div>
          <div className="space-y-3 text-sm">
             <div>
                <span className="text-slate-500 text-xs block">Full Name</span>
                <span className="text-slate-200">{result.frontDetails.fullName || "N/A"}</span>
             </div>
             <div>
                <span className="text-slate-500 text-xs block">Register Number</span>
                <span className="text-slate-200">{result.frontDetails.registerNumber || "N/A"}</span>
             </div>
             <div>
                <span className="text-slate-500 text-xs block">Department</span>
                <span className="text-slate-200">{result.frontDetails.departmentName || "N/A"}</span>
             </div>
          </div>
        </div>

        {/* Barcode/QR Data */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
           <div className="flex items-center gap-2 mb-3">
             <QrCode className="w-4 h-4 text-purple-400" />
             <h3 className="text-purple-200 font-bold text-sm">QR / Barcode Data</h3>
          </div>
          <div className="space-y-3 text-sm">
             <div className="relative">
                <span className="text-slate-500 text-xs block">Full Name</span>
                <span className="text-slate-200">{result.barcodeDetails.fullName || "Not readable"}</span>
                {result.matchStatus.nameMatch ? 
                    <CheckCircle className="w-3 h-3 text-emerald-500 absolute top-0 right-0" /> : 
                    <XCircle className="w-3 h-3 text-red-500 absolute top-0 right-0" />
                }
             </div>
             <div className="relative">
                <span className="text-slate-500 text-xs block">Register Number</span>
                <span className="text-slate-200">{result.barcodeDetails.registerNumber || "Not readable"}</span>
                {result.matchStatus.registerNumberMatch ? 
                    <CheckCircle className="w-3 h-3 text-emerald-500 absolute top-0 right-0" /> : 
                    <XCircle className="w-3 h-3 text-red-500 absolute top-0 right-0" />
                }
             </div>
             <div className="relative">
                <span className="text-slate-500 text-xs block">Department</span>
                <span className="text-slate-200">{result.barcodeDetails.departmentName || "Not readable"}</span>
                {result.matchStatus.departmentMatch ? 
                    <CheckCircle className="w-3 h-3 text-emerald-500 absolute top-0 right-0" /> : 
                    <XCircle className="w-3 h-3 text-red-500 absolute top-0 right-0" />
                }
             </div>
          </div>
        </div>
      </div>

      {/* Security Checks */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-8">
        <SecurityBadge label="Font Check" pass={result.securityAnalysis.fontsOk} />
        <SecurityBadge label="Layout" pass={result.securityAnalysis.layoutOk} />
        <SecurityBadge label="QR/Barcode" pass={result.securityAnalysis.barcodeReadable} />
        <SecurityBadge label="Tamper Check" pass={!result.securityAnalysis.tamperingDetected} />
      </div>

      <button
        onClick={onReset}
        className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors border border-slate-500"
      >
        Scan Another ID
      </button>
    </div>
  );
};

const SecurityBadge = ({ label, pass }: { label: string, pass: boolean }) => (
  <div className={`flex flex-col items-center justify-center p-2 rounded border ${pass ? 'bg-emerald-900/20 border-emerald-800' : 'bg-red-900/20 border-red-800'}`}>
     {pass ? <CheckCircle className="w-5 h-5 text-emerald-500 mb-1" /> : <XCircle className="w-5 h-5 text-red-500 mb-1" />}
     <span className={`text-[10px] uppercase font-bold ${pass ? 'text-emerald-300' : 'text-red-300'}`}>{label}</span>
  </div>
);

export default AnalysisResult;