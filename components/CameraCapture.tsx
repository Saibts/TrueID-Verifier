import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, Smartphone, AlertCircle } from 'lucide-react';
import { CameraError } from '../types';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  label: string;
  instruction: string;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, label, instruction }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<CameraError | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError(null);
    } catch (err: any) {
      console.error("Camera access error:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError({ type: 'PERMISSION_DENIED', message: 'Camera permission denied. Please allow access.' });
      } else if (err.name === 'NotFoundError') {
        setError({ type: 'NOT_FOUND', message: 'No camera device found.' });
      } else {
        setError({ type: 'UNKNOWN', message: 'Failed to start camera.' });
      }
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Match canvas size to video size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(imageData);
      }
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 p-6 bg-slate-800 rounded-xl border border-red-500/30 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h3 className="text-lg font-bold text-red-100 mb-2">Camera Error</h3>
        <p className="text-slate-400 mb-4">{error.message}</p>
        <button 
          onClick={() => startCamera()}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <div className="w-full mb-4 text-center">
        <h2 className="text-xl font-bold text-white mb-1">{label}</h2>
        <p className="text-sm text-slate-400">{instruction}</p>
      </div>

      <div className="relative w-full aspect-[4/3] bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-700">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover"
        />
        
        {/* Overlay Guide */}
        <div className="absolute inset-0 border-2 border-emerald-500/50 m-8 rounded-lg pointer-events-none flex items-center justify-center">
           <div className="w-full h-0.5 bg-emerald-500/30 absolute top-1/2 -translate-y-1/2"></div>
        </div>

        {/* Scan line effect */}
        <div className="scan-line opacity-30"></div>
      </div>

      <div className="flex items-center gap-6 mt-6">
        <button
          onClick={switchCamera}
          className="p-4 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-600"
          title="Switch Camera"
        >
          <RefreshCw className="w-6 h-6" />
        </button>

        <button
          onClick={captureImage}
          className="p-6 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95 border-4 border-slate-900 ring-2 ring-emerald-500"
          title="Capture"
        >
          <Camera className="w-8 h-8" />
        </button>

        <div className="p-4 w-[58px]"></div> {/* Spacer for symmetry */}
      </div>

      {/* Hidden canvas for capturing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraCapture;