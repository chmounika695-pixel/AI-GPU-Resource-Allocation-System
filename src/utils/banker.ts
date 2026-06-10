import { AIJob, ResourceVector, BankerResult, BankStep } from '../types';

export function calculateRemainingNeed(max: ResourceVector, alloc: ResourceVector): ResourceVector {
  return {
    gpu: Math.max(0, max.gpu - alloc.gpu),
    ram: Math.max(0, max.ram - alloc.ram),
    cpu: Math.max(0, max.cpu - alloc.cpu)
  };
}

export function isLessOrEqual(v1: ResourceVector, v2: ResourceVector): boolean {
  return v1.gpu <= v2.gpu && v1.ram <= v2.ram && v1.cpu <= v2.cpu;
}

export function addVectors(v1: ResourceVector, v2: ResourceVector): ResourceVector {
  return {
    gpu: v1.gpu + v2.gpu,
    ram: v1.ram + v2.ram,
    cpu: v1.cpu + v2.cpu
  };
}

export function subVectors(v1: ResourceVector, v2: ResourceVector): ResourceVector {
  return {
    gpu: Math.max(0, v1.gpu - v2.gpu),
    ram: Math.max(0, v1.ram - v2.ram),
    cpu: Math.max(0, v1.cpu - v2.cpu)
  };
}

/**
 * Executes the full Banker's Safety Algorithm over active jobs
 */
export function runBankersAlgorithm(
  jobs: AIJob[],
  totalAvailable: ResourceVector
): BankerResult {
  const logs: string[] = [];
  const steps: BankStep[] = [];
  const safeSequence: string[] = [];

  // Filter out jobs that are already completed
  const activeJobs = jobs.filter(j => j.status !== 'Completed');

  // If there are no active jobs, system is inherently safe
  if (activeJobs.length === 0) {
    return {
      isSafe: true,
      safeSequence: [],
      logs: ['No active jobs in the system. Default safety state holds.'],
      steps: []
    };
  }

  // Work state starts as current Available resources
  let work = { ...totalAvailable };
  logs.push(`Initializing safety check with Work vector = GPU: ${work.gpu}, RAM: ${work.ram}GB, CPU: ${work.cpu} Cores`);

  // Finish tracking
  const finishMap: { [key: string]: boolean } = {};
  activeJobs.forEach(j => {
    finishMap[j.id] = false;
  });

  let stepCount = 0;
  let possible = true;

  while (possible) {
    let found = false;

    for (const job of activeJobs) {
      if (!finishMap[job.id]) {
        const need = job.remainingNeed;
        const alloc = job.allocation;

        logs.push(`Assessing process [${job.name}]... Need: [${need.gpu}, ${need.ram}G, ${need.cpu}C] vs Available: [${work.gpu}, ${work.ram}G, ${work.cpu}C]`);

        if (isLessOrEqual(need, work)) {
          const availableBefore = { ...work };
          work = addVectors(work, alloc);
          finishMap[job.id] = true;
          found = true;
          stepCount++;

          logs.push(`✓ Process [${job.name}] allocated. Can run to completion and release resources. Released allocation: [${alloc.gpu}, ${alloc.ram}G, ${alloc.cpu}C]. New Work: [${work.gpu}, ${work.ram}G, ${work.cpu}C].`);

          steps.push({
            stepIndex: stepCount,
            jobId: job.id,
            jobName: job.name,
            reason: `Remaining Need [GPU: ${need.gpu}, RAM: ${need.ram}GB, CPU: ${need.cpu} Cores] is less than or equal to Available [GPU: ${availableBefore.gpu}, RAM: ${availableBefore.ram}GB, CPU: ${availableBefore.cpu} Cores].`,
            availableBefore,
            allocationReleased: { ...alloc },
            availableAfter: { ...work }
          });

          safeSequence.push(job.id);
          break; // restart search with updated work vector
        } else {
          logs.push(`✗ Process [${job.name}] must wait: resource need exceeds currently available work vector.`);
        }
      }
    }

    if (!found) {
      possible = false; // no progress made in entire loop, break out
    }
  }

  // Check if all active jobs are finished
  const unsafeJobs = activeJobs.filter(j => !finishMap[j.id]);
  const isSafe = unsafeJobs.length === 0;

  if (isSafe) {
    logs.push(`System is in a SAFE STATE! Safe execution path found.`);
  } else {
    logs.push(`System is in an UNSAFE STATE! The following jobs are deadlocked or waiting indefinitely: ${unsafeJobs.map(j => j.name).join(', ')}.`);
  }

  return {
    isSafe,
    safeSequence,
    logs,
    steps
  };
}
