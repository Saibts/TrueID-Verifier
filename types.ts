export enum AppStep {
  INTRO = 'INTRO',
  CAPTURE_FRONT = 'CAPTURE_FRONT',
  CAPTURE_BACK = 'CAPTURE_BACK',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}

export interface ExtractedDetails {
  fullName: string;
  registerNumber: string;
  departmentName: string;
  expirationDate?: string;
}

export interface VerificationResult {
  isReal: boolean;
  confidenceScore: number;
  frontDetails: ExtractedDetails;
  barcodeDetails: ExtractedDetails;
  matchStatus: {
    nameMatch: boolean;
    registerNumberMatch: boolean;
    departmentMatch: boolean;
  };
  securityAnalysis: {
    fontsOk: boolean;
    layoutOk: boolean;
    barcodeReadable: boolean;
    tamperingDetected: boolean;
  };
  summary: string;
  flaggedIssues: string[];
}

export interface CameraError {
  type: 'PERMISSION_DENIED' | 'NOT_FOUND' | 'UNKNOWN';
  message: string;
}