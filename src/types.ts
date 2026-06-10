export interface ResourceVector {
  gpu: number;
  ram: number;
  cpu: number;
}

export type JobStatus = 'Waiting' | 'Allocating' | 'Running' | 'Completed' | 'Denied';

export interface AIJob {
  id: string;
  name: string;
  type: string; // chatbot, image_train, detection, speech, recommendation, auto_vehicle, medical_diag
  maxNeed: ResourceVector;
  allocation: ResourceVector;
  remainingNeed: ResourceVector;
  status: JobStatus;
}

export interface BankStep {
  stepIndex: number;
  jobId: string;
  jobName: string;
  reason: string;
  availableBefore: ResourceVector;
  allocationReleased: ResourceVector;
  availableAfter: ResourceVector;
}

export interface BankerResult {
  isSafe: boolean;
  safeSequence: string[]; // List of Job IDs
  logs: string[];
  steps: BankStep[];
}
