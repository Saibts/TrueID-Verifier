import React, { useState } from 'react';
import { Scan, Shield, AlertTriangle, ArrowRight } from 'lucide-react';
import CameraCapture from './components/CameraCapture';
import AnalysisResult from './components/AnalysisResult';
import { verifyIdCard } from './services/geminiService';
import { AppStep, VerificationResult } from './types';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.INTRO);
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStart = () => {
    setStep(AppStep.CAPTURE_FRONT);
    setErrorMsg(null);
  };

  const handleFrontCapture = (imageData: string) => {
    setFrontImage(imageData);
    setStep(AppStep.CAPTURE_BACK);
  };

  const handleBackCapture = async (imageData: string) => {
    setBackImage(imageData);
    setStep(AppStep.ANALYZING);
    
    // We have both images now, trigger verification
    if (frontImage) {
        try {
            const verificationData = await verifyIdCard(frontImage, imageData);
            setResult(verificationData);
            setStep(AppStep.RESULTS);
        } catch (err: any) {
            console.error(err);
            setErrorMsg("Failed to analyze the documents. Please try ensuring better lighting and clearer focus.");
            setStep(AppStep.ERROR);
        }
    } else {
        setErrorMsg("Front image was lost. Please restart.");
        setStep(AppStep.ERROR);
    }
  };

  const handleReset = () => {
    setStep(AppStep.INTRO);
    setFrontImage(null);
    setBackImage(null);
    setResult(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="p-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500 rounded-lg shadow-lg shadow-emerald-500/20">
              <Scan className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">TrueID<span className="text-emerald-500">Verifier</span></h1>
              <p className="text-xs text-slate-400 font-mono hidden sm:block">AI-POWERED FORENSIC ANALYSIS</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-mono text-emerald-500">SYSTEM ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center p-4">
        
        {/* Step: Intro */}
        {step === AppStep.INTRO && (
          <div className="max-w-lg text-center space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="space-y-4">
               <Shield className="w-24 h-24 text-slate-700 mx-auto" />
               <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">
                 Identity Verification
               </h2>
               <p className="text-slate-400 text-lg">
                 Advanced cross-referencing system. We analyze the <span className="text-white font-medium">Visual ID</span> against the <span className="text-white font-medium">Embedded QR/Barcode</span> to detect forgeries.
               </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-left">
              <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                <span className="text-2xl mb-2 block">📸</span>
                <h3 className="font-bold text-white">Visual OCR</h3>
                <p className="text-xs text-slate-500">Extracts text from the card face.</p>
              </div>
              <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                 <span className="text-2xl mb-2 block">🏁</span>
                <h3 className="font-bold text-white">QR / Barcode</h3>
                <p className="text-xs text-slate-500">Decodes QR or PDF417 data.</p>
              </div>
            </div>

            <button
              onClick={handleStart}
              className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-emerald-600 font-pj rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 hover:bg-emerald-500 active:scale-95"
            >
              Start Verification <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {/* Step: Capture Front */}
        {step === AppStep.CAPTURE_FRONT && (
          <CameraCapture 
            label="Scan Front of ID" 
            instruction="Align the front of the ID card within the frame."
            onCapture={handleFrontCapture}
          />
        )}

        {/* Step: Capture Back */}
        {step === AppStep.CAPTURE_BACK && (
           <CameraCapture 
           label="Scan Back of ID" 
           instruction="Flip the card. Ensure the QR Code or Barcode is clearly visible."
           onCapture={handleBackCapture}
         />
        )}

        {/* Step: Analyzing */}
        {step === AppStep.ANALYZING && (
          <div className="text-center space-y-8">
            <div className="relative w-24 h-24 mx-auto">
              <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <Scan className="absolute inset-0 m-auto w-10 h-10 text-emerald-500 animate-pulse" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white animate-pulse">Analyzing Document</h3>
              <p className="text-slate-400 mt-2">Decoding QR/Barcode...</p>
              <p className="text-slate-500 text-sm mt-1">Comparing visual markers...</p>
            </div>
          </div>
        )}

        {/* Step: Results */}
        {step === AppStep.RESULTS && result && (
          <AnalysisResult result={result} onReset={handleReset} />
        )}

        {/* Step: Error */}
        {step === AppStep.ERROR && (
           <div className="max-w-md w-full bg-slate-900 border border-red-900/50 p-8 rounded-2xl text-center">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Analysis Failed</h3>
              <p className="text-slate-400 mb-6">{errorMsg || "An unknown error occurred."}</p>
              <button 
                onClick={handleReset}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
              >
                Try Again
              </button>
           </div>
        )}

      </main>

       <footer className="p-4 text-center text-slate-600 text-xs font-mono border-t border-slate-900/50">
        SECURE ID VERIFICATION SYSTEM V1.0 • POWERED BY GEMINI
      </footer>
    </div>
  );
};

export default App;