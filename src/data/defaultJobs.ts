import { AIJob } from '../types';

export const INITIAL_TOTAL_RESOURCES = {
  gpu: 8,
  ram: 64, // GB
  cpu: 32  // Cores
};

export const DEFAULT_JOBS: AIJob[] = [
  {
    id: 'job-1',
    name: 'LLM Chatbot Fine-Tuning',
    type: 'chatbot',
    maxNeed: { gpu: 3, ram: 24, cpu: 12 },
    allocation: { gpu: 1, ram: 8, cpu: 4 },
    remainingNeed: { gpu: 2, ram: 16, cpu: 8 },
    status: 'Running'
  },
  {
    id: 'job-2',
    name: 'ResNet Image Classification',
    type: 'image_train',
    maxNeed: { gpu: 1, ram: 8, cpu: 4 },
    allocation: { gpu: 1, ram: 8, cpu: 2 },
    remainingNeed: { gpu: 0, ram: 0, cpu: 2 },
    status: 'Running'
  },
  {
    id: 'job-3',
    name: 'YOLOv8 Active Object Detection',
    type: 'detection',
    maxNeed: { gpu: 4, ram: 32, cpu: 16 },
    allocation: { gpu: 2, ram: 16, cpu: 8 },
    remainingNeed: { gpu: 2, ram: 16, cpu: 8 },
    status: 'Running'
  },
  {
    id: 'job-4',
    name: 'Whisper Speech Recognition',
    type: 'speech',
    maxNeed: { gpu: 2, ram: 16, cpu: 8 },
    allocation: { gpu: 1, ram: 8, cpu: 4 },
    remainingNeed: { gpu: 1, ram: 8, cpu: 4 },
    status: 'Waiting'
  },
  {
    id: 'job-5',
    name: '2D MRI Medical Diagnosis CNN',
    type: 'medical_diag',
    maxNeed: { gpu: 3, ram: 24, cpu: 12 },
    allocation: { gpu: 1, ram: 8, cpu: 6 },
    remainingNeed: { gpu: 2, ram: 16, cpu: 6 },
    status: 'Waiting'
  }
];

export const JOB_TYPES_POOL = [
  { name: 'LLM Chatbot Fine-Tuning', type: 'chatbot', baseMax: { gpu: 3, ram: 24, cpu: 12 } },
  { name: 'ResNet Image Classification', type: 'image_train', baseMax: { gpu: 2, ram: 12, cpu: 6 } },
  { name: 'YOLOv8 Active Object Detection', type: 'detection', baseMax: { gpu: 4, ram: 32, cpu: 16 } },
  { name: 'Whisper Speech Recognition', type: 'speech', baseMax: { gpu: 2, ram: 16, cpu: 8 } },
  { name: 'DLRM Recommendation System', type: 'recommendation', baseMax: { gpu: 3, ram: 28, cpu: 14 } },
  { name: 'NuMRIC Medical Diagnosis CNN', type: 'medical_diag', baseMax: { gpu: 3, ram: 24, cpu: 12 } },
  { name: 'NuPlan Autonomous Vehicles RL', type: 'auto_vehicle', baseMax: { gpu: 4, ram: 32, cpu: 20 } }
];
