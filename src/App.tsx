import React, { useState, useMemo } from 'react';
import { 
  Play, 
  RotateCcw, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle,
  BookOpen,
  ArrowRight
} from 'lucide-react';

// Define the core types for our academic Banker's Algorithm simulator
interface ResourceVector {
  gpu: number;
  ram: number;
  cpu: number;
}

interface Process {
  id: string;
  name: string;
  max: ResourceVector;
  allocated: ResourceVector;
}

interface StepDetails {
  stepIndex: number;
  processId: string;
  processName: string;
  need: ResourceVector;
  availableBefore: ResourceVector;
  allocatedReleased: ResourceVector;
  availableAfter: ResourceVector;
  passed: boolean;
}

interface BankerAnalysisResult {
  isSafe: boolean;
  safeSequence: string[];
  steps: StepDetails[];
  error?: string;
}

// Abraham Silberschatz standard Operating System Concepts textbook defaults
const DEFAULT_TOTAL_RESOURCES: ResourceVector = {
  gpu: 10,
  ram: 5,
  cpu: 7
};

const DEFAULT_PROCESSES: Process[] = [
  {
    id: 'P0',
    name: 'Chatbot Fine-Tuning',
    max: { gpu: 7, ram: 5, cpu: 3 },
    allocated: { gpu: 0, ram: 1, cpu: 0 }
  },
  {
    id: 'P1',
    name: 'Image Classification',
    max: { gpu: 3, ram: 2, cpu: 2 },
    allocated: { gpu: 2, ram: 0, cpu: 0 }
  },
  {
    id: 'P2',
    name: 'Object Detection',
    max: { gpu: 9, ram: 0, cpu: 2 },
    allocated: { gpu: 3, ram: 0, cpu: 2 }
  },
  {
    id: 'P3',
    name: 'Speech Recognition',
    max: { gpu: 2, ram: 2, cpu: 2 },
    allocated: { gpu: 2, ram: 1, cpu: 1 }
  },
  {
    id: 'P4',
    name: 'Medical Diagnosis',
    max: { gpu: 4, ram: 3, cpu: 3 },
    allocated: { gpu: 0, ram: 0, cpu: 2 }
  }
];

export default function App() {
  // Input fields for resource inputs
  const [inputGpu, setInputGpu] = useState<string>(DEFAULT_TOTAL_RESOURCES.gpu.toString());
  const [inputRam, setInputRam] = useState<string>(DEFAULT_TOTAL_RESOURCES.ram.toString());
  const [inputCpu, setInputCpu] = useState<string>(DEFAULT_TOTAL_RESOURCES.cpu.toString());

  // Applied total system resource state
  const [totalResources, setTotalResources] = useState<ResourceVector>(DEFAULT_TOTAL_RESOURCES);

  // Processes state
  const [processes, setProcesses] = useState<Process[]>(() => JSON.parse(JSON.stringify(DEFAULT_PROCESSES)));

  // Simulation execution results
  const [simulationResult, setSimulationResult] = useState<BankerAnalysisResult | null>(null);
  const [hasRun, setHasRun] = useState<boolean>(false);

  // Feature 3 & Animation States
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [animationIntervalId, setAnimationIntervalId] = useState<any>(null);

  // Resource Request State
  const [reqProcessId, setReqProcessId] = useState<string>('');
  const [reqGpu, setReqGpu] = useState<string>('');
  const [reqRam, setReqRam] = useState<string>('');
  const [reqCpu, setReqCpu] = useState<string>('');
  const [reqMessage, setReqMessage] = useState<string>('');
  const [reqMessageType, setReqMessageType] = useState<'success' | 'error' | ''>('');

  // Resource Release State
  const [relProcessId, setRelProcessId] = useState<string>('');
  const [relGpu, setRelGpu] = useState<string>('');
  const [relRam, setRelRam] = useState<string>('');
  const [relCpu, setRelCpu] = useState<string>('');
  const [relMessage, setRelMessage] = useState<string>('');
  const [relMessageType, setRelMessageType] = useState<'success' | 'error' | ''>('');

  // Clear running animation helper
  const clearRunningAnimation = () => {
    if (animationIntervalId) {
      clearInterval(animationIntervalId);
      setAnimationIntervalId(null);
    }
    setActiveStepIndex(null);
  };

  React.useEffect(() => {
    return () => {
      if (animationIntervalId) {
        clearInterval(animationIntervalId);
      }
    };
  }, [animationIntervalId]);

  // Load safe example preset
  const handleLoadSafeExample = () => {
    clearRunningAnimation();
    setInputGpu(DEFAULT_TOTAL_RESOURCES.gpu.toString());
    setInputRam(DEFAULT_TOTAL_RESOURCES.ram.toString());
    setInputCpu(DEFAULT_TOTAL_RESOURCES.cpu.toString());
    setTotalResources(DEFAULT_TOTAL_RESOURCES);
    setProcesses(JSON.parse(JSON.stringify(DEFAULT_PROCESSES)));
    setHasRun(false);
    setSimulationResult(null);
    setReqGpu("");
    setReqRam("");
    setReqCpu("");
    setReqMessage("");
    setReqMessageType("");
    setRelGpu("");
    setRelRam("");
    setRelCpu("");
    setRelMessage("");
    setRelMessageType("");
  };

  // Load unsafe example preset
  const handleLoadUnsafeExample = () => {
    clearRunningAnimation();
    setInputGpu("10");
    setInputRam("5");
    setInputCpu("7");
    setTotalResources({ gpu: 10, ram: 5, cpu: 7 });
    setProcesses([
      {
        id: 'P0',
        name: 'Chatbot Fine-Tuning',
        max: { gpu: 7, ram: 5, cpu: 3 },
        allocated: { gpu: 3, ram: 1, cpu: 1 }
      },
      {
        id: 'P1',
        name: 'Image Classification',
        max: { gpu: 3, ram: 2, cpu: 2 },
        allocated: { gpu: 2, ram: 1, cpu: 1 }
      },
      {
        id: 'P2',
        name: 'Object Detection',
        max: { gpu: 9, ram: 2, cpu: 2 },
        allocated: { gpu: 3, ram: 1, cpu: 2 }
      },
      {
        id: 'P3',
        name: 'Speech Recognition',
        max: { gpu: 4, ram: 3, cpu: 2 },
        allocated: { gpu: 2, ram: 2, cpu: 1 }
      },
      {
        id: 'P4',
        name: 'Medical Diagnosis',
        max: { gpu: 4, ram: 3, cpu: 3 },
        allocated: { gpu: 0, ram: 0, cpu: 2 }
      }
    ]);
    setHasRun(false);
    setSimulationResult(null);
    setReqGpu("");
    setReqRam("");
    setReqCpu("");
    setReqMessage("");
    setReqMessageType("");
    setRelGpu("");
    setRelRam("");
    setRelCpu("");
    setRelMessage("");
    setRelMessageType("");
  };

  // Dynamic process status label helper
  const getProcessStatus = (processId: string) => {
    if (!hasRun || !simulationResult) {
      return {
        label: 'Waiting',
        colorClass: 'bg-yellow-950/80 text-yellow-400 border-yellow-800/40',
        icon: '🟡'
      };
    }

    if (activeStepIndex !== null) {
      const currentStep = simulationResult.steps[activeStepIndex];
      const isCurrent = currentStep?.processId === processId;
      
      if (isCurrent) {
        return {
          label: 'Executing',
          colorClass: 'bg-blue-950 text-blue-400 border-blue-800/40 animate-pulse ring-1 ring-blue-500',
          icon: '⚡'
        };
      }

      const completedSteps = simulationResult.steps.slice(0, activeStepIndex);
      const wasExecuted = completedSteps.some(s => s.processId === processId && s.passed);

      if (wasExecuted) {
        return {
          label: 'Executed',
          colorClass: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/40',
          icon: '🟢'
        };
      }

      const currentStepFailed = completedSteps.some(s => s.processId === processId && !s.passed);
      if (currentStepFailed) {
        return {
          label: 'Blocked',
          colorClass: 'bg-red-950/80 text-red-400 border-red-900/40',
          icon: '🔴'
        };
      }

      return {
        label: 'Waiting',
        colorClass: 'bg-yellow-950/80 text-yellow-400 border-yellow-800/40',
        icon: '🟡'
      };
    }

    const isExecuted = simulationResult.safeSequence.includes(processId);
    if (isExecuted) {
      return {
        label: 'Executed',
        colorClass: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/40',
        icon: '🟢'
      };
    }

    if (simulationResult.isSafe) {
      return {
        label: 'Executed',
        colorClass: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/40',
        icon: '🟢'
      };
    } else {
      return {
        label: 'Blocked',
        colorClass: 'bg-red-950/80 text-red-400 border-red-900/40',
        icon: '🔴'
      };
    }
  };

  // Automatic sum of allocated resources
  const sumAllocated = useMemo(() => {
    return processes.reduce((acc, p) => ({
      gpu: acc.gpu + p.allocated.gpu,
      ram: acc.ram + p.allocated.ram,
      cpu: acc.cpu + p.allocated.cpu
    }), { gpu: 0, ram: 0, cpu: 0 });
  }, [processes]);

  // Automatic calculation of available resources: Available = Total - Sum(Allocated)
  const availableResources = useMemo(() => {
    return {
      gpu: totalResources.gpu - sumAllocated.gpu,
      ram: totalResources.ram - sumAllocated.ram,
      cpu: totalResources.cpu - sumAllocated.cpu
    };
  }, [totalResources, sumAllocated]);

  // Real-time validation errors for system state (sum of allocated exceeds applied total)
  const validationErrors = useMemo(() => {
    return {
      gpu: totalResources.gpu < sumAllocated.gpu,
      ram: totalResources.ram < sumAllocated.ram,
      cpu: totalResources.cpu < sumAllocated.cpu,
      hasError: totalResources.gpu < sumAllocated.gpu || 
                totalResources.ram < sumAllocated.ram || 
                totalResources.cpu < sumAllocated.cpu
    };
  }, [totalResources, sumAllocated]);

  // Real-time validation errors for inputs in resource panel (if they are less than sum of allocated)
  const inputErrors = useMemo(() => {
    const enteredGpu = parseInt(inputGpu) || 0;
    const enteredRam = parseInt(inputRam) || 0;
    const enteredCpu = parseInt(inputCpu) || 0;
    return {
      gpu: enteredGpu < sumAllocated.gpu,
      ram: enteredRam < sumAllocated.ram,
      cpu: enteredCpu < sumAllocated.cpu,
      hasError: enteredGpu < sumAllocated.gpu || enteredRam < sumAllocated.ram || enteredCpu < sumAllocated.cpu
    };
  }, [inputGpu, inputRam, inputCpu, sumAllocated]);

  // Handle direct cell editing for Max and Allocated fields
  const handleCellChange = (
    processId: string, 
    matrixType: 'max' | 'allocated', 
    resource: 'gpu' | 'ram' | 'cpu', 
    value: string
  ) => {
    // Reset simulation status on editing to force fresh re-evaluation
    clearRunningAnimation();
    setHasRun(false);
    setSimulationResult(null);

    const intValue = Math.max(0, parseInt(value) || 0);

    setProcesses(prev => prev.map(p => {
      if (p.id === processId) {
        return {
          ...p,
          [matrixType]: {
            ...p[matrixType],
            [resource]: intValue
          }
        };
      }
      return p;
    }));
  };

  // Update process names
  const handleNameChange = (processId: string, name: string) => {
    setProcesses(prev => prev.map(p => {
      if (p.id === processId) {
        return { ...p, name };
      }
      return p;
    }));
  };

  // Add process
  const handleAddProcess = () => {
    clearRunningAnimation();
    setHasRun(false);
    setSimulationResult(null);

    const nextIdNumber = processes.length > 0
      ? Math.max(...processes.map(p => parseInt(p.id.replace(/[^\d]/g, '')) || 0)) + 1
      : 0;
    
    const newProcess: Process = {
      id: `P${nextIdNumber}`,
      name: `Process ${nextIdNumber}`,
      max: { gpu: 0, ram: 0, cpu: 0 },
      allocated: { gpu: 0, ram: 0, cpu: 0 }
    };

    setProcesses([...processes, newProcess]);
  };

  // Delete process
  const handleDeleteProcess = (id: string) => {
    clearRunningAnimation();
    setHasRun(false);
    setSimulationResult(null);
    setProcesses(processes.filter(p => p.id !== id));
  };

  // Resource Input Panel handlers
  const handleApplyResourceChanges = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    clearRunningAnimation();
    setHasRun(false);
    setSimulationResult(null);

    const newGpu = Math.max(0, parseInt(inputGpu) || 0);
    const newRam = Math.max(0, parseInt(inputRam) || 0);
    const newCpu = Math.max(0, parseInt(inputCpu) || 0);

    // Ensure we apply resources, but also validation will warn the user immediately
    setTotalResources({ gpu: newGpu, ram: newRam, cpu: newCpu });
  };

  // Reset entire simulator to standard Operating Systems textbook problem
  const handleReset = () => {
    clearRunningAnimation();
    setInputGpu(DEFAULT_TOTAL_RESOURCES.gpu.toString());
    setInputRam(DEFAULT_TOTAL_RESOURCES.ram.toString());
    setInputCpu(DEFAULT_TOTAL_RESOURCES.cpu.toString());
    
    setTotalResources(DEFAULT_TOTAL_RESOURCES);
    setProcesses(JSON.parse(JSON.stringify(DEFAULT_PROCESSES)));
    
    setHasRun(false);
    setSimulationResult(null);

    setReqGpu("");
    setReqRam("");
    setReqCpu("");
    setReqMessage("");
    setReqMessageType("");
    setRelGpu("");
    setRelRam("");
    setRelCpu("");
    setRelMessage("");
    setRelMessageType("");
  };

  // Banker's Safety Algorithm logic
  const runBankersAlgorithm = (targetProcesses?: Process[]) => {
    // Clear any prior running animation state
    clearRunningAnimation();

    const activeProcesses = targetProcesses || processes;
    const activeSumAllocated = activeProcesses.reduce((acc, p) => ({
      gpu: acc.gpu + p.allocated.gpu,
      ram: acc.ram + p.allocated.ram,
      cpu: acc.cpu + p.allocated.cpu
    }), { gpu: 0, ram: 0, cpu: 0 });

    const hasAllocError = totalResources.gpu < activeSumAllocated.gpu || 
                          totalResources.ram < activeSumAllocated.ram || 
                          totalResources.cpu < activeSumAllocated.cpu;

    // 1. Initial Validation: Check if allocations don't exceed total resources
    if (hasAllocError) {
      setSimulationResult({
        isSafe: false,
        safeSequence: [],
        steps: [],
        error: "Allocation contains errors: Sum of allocated resources exceeds total available resources in the system!"
      });
      setHasRun(true);
      return;
    }

    // Work starts as Available resource array
    let work: ResourceVector = {
      gpu: totalResources.gpu - activeSumAllocated.gpu,
      ram: totalResources.ram - activeSumAllocated.ram,
      cpu: totalResources.cpu - activeSumAllocated.cpu
    };
    
    // Finish list tracking: true if process is completed
    const finish: { [processId: string]: boolean } = {};
    activeProcesses.forEach(p => {
      finish[p.id] = false;
    });

    const steps: StepDetails[] = [];
    const safeSequence: string[] = [];
    
    let possible = true;
    let stepIndex = 1;

    while (possible) {
      let foundThisRound = false;

      for (const p of activeProcesses) {
        if (!finish[p.id]) {
          const need = {
            gpu: p.max.gpu - p.allocated.gpu,
            ram: p.max.ram - p.allocated.ram,
            cpu: p.max.cpu - p.allocated.cpu
          };

          // Check if Need_i <= Work
          const canExecute = need.gpu <= work.gpu && need.ram <= work.ram && need.cpu <= work.cpu;

          if (canExecute) {
            const availableBefore = { ...work };
            
            // Resources released = Work + Allocated
            work = {
              gpu: work.gpu + p.allocated.gpu,
              ram: work.ram + p.allocated.ram,
              cpu: work.cpu + p.allocated.cpu
            };

            finish[p.id] = true;
            foundThisRound = true;
            safeSequence.push(p.id);

            steps.push({
              stepIndex,
              processId: p.id,
              processName: p.name,
              need,
              availableBefore,
              allocatedReleased: { ...p.allocated },
              availableAfter: { ...work },
              passed: true
            });

            stepIndex++;
            break; // Restart scan with updated Work vector
          }
        }
      }

      // If we scanned all processes and found none that can execute, safety loop exits
      if (!foundThisRound) {
        possible = false;
      }
    }

    // If all processes finished, system is SAFE
    const allFinished = activeProcesses.every(p => finish[p.id]);

    // Add failed steps for all unfinished processes that caused the safety check to stall
    if (!allFinished) {
      let failStepIndex = stepIndex;
      activeProcesses.forEach(p => {
        if (!finish[p.id]) {
          const need = {
            gpu: p.max.gpu - p.allocated.gpu,
            ram: p.max.ram - p.allocated.ram,
            cpu: p.max.cpu - p.allocated.cpu
          };
          steps.push({
            stepIndex: failStepIndex++,
            processId: p.id,
            processName: p.name,
            need,
            availableBefore: { ...work },
            allocatedReleased: { ...p.allocated },
            availableAfter: { ...work }, // No change in system Available
            passed: false
          });
        }
      });
    }

    const finalResult: BankerAnalysisResult = {
      isSafe: allFinished,
      safeSequence,
      steps,
      error: allFinished ? undefined : "An unsafe state is detected. No remaining processes can be executed as their resource needs exceed the currently available system capacity."
    };

    setSimulationResult(finalResult);
    setHasRun(true);

    // Run animation step-by-step
    if (finalResult.steps.length > 0) {
      setActiveStepIndex(0);
      let current = 0;
      const interval = setInterval(() => {
        current++;
        if (current < finalResult.steps.length) {
          setActiveStepIndex(current);
        } else {
          clearInterval(interval);
          setActiveStepIndex(null); // Animation finished, show final results
        }
      }, 700);

      setAnimationIntervalId(interval);
    }
  };

  // Evaluate banker's safety purely without mutating state
  const evaluateSafetyPure = (tempProcesses: Process[], tempTotal: ResourceVector): boolean => {
    const sumAllocated = tempProcesses.reduce((acc, p) => ({
      gpu: acc.gpu + p.allocated.gpu,
      ram: acc.ram + p.allocated.ram,
      cpu: acc.cpu + p.allocated.cpu
    }), { gpu: 0, ram: 0, cpu: 0 });

    let work: ResourceVector = {
      gpu: tempTotal.gpu - sumAllocated.gpu,
      ram: tempTotal.ram - sumAllocated.ram,
      cpu: tempTotal.cpu - sumAllocated.cpu
    };

    const finish: { [processId: string]: boolean } = {};
    tempProcesses.forEach(p => {
      finish[p.id] = false;
    });

    let possible = true;
    while (possible) {
      let foundThisRound = false;

      for (const p of tempProcesses) {
        if (!finish[p.id]) {
          const need = {
            gpu: p.max.gpu - p.allocated.gpu,
            ram: p.max.ram - p.allocated.ram,
            cpu: p.max.cpu - p.allocated.cpu
          };

          const canExecute = need.gpu <= work.gpu && need.ram <= work.ram && need.cpu <= work.cpu;

          if (canExecute) {
            work = {
              gpu: work.gpu + p.allocated.gpu,
              ram: work.ram + p.allocated.ram,
              cpu: work.cpu + p.allocated.cpu
            };
            finish[p.id] = true;
            foundThisRound = true;
            break; // Restart scan with updated Work vector
          }
        }
      }

      if (!foundThisRound) {
        possible = false;
      }
    }

    return tempProcesses.every(p => finish[p.id]);
  };

  // Feature 1: Resource Request Mode helper
  const handleResourceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setReqMessage("");
    setReqMessageType("");

    const processId = processes.some(p => p.id === reqProcessId) 
      ? reqProcessId 
      : (processes[0]?.id || "");

    if (!processId) {
      setReqMessage("Error: No process selected.");
      setReqMessageType("error");
      return;
    }

    const p = processes.find(proc => proc.id === processId);
    if (!p) {
      setReqMessage("Error: Selected process not found.");
      setReqMessageType("error");
      return;
    }

    const rGpu = Math.max(0, parseInt(reqGpu) || 0);
    const rRam = Math.max(0, parseInt(reqRam) || 0);
    const rCpu = Math.max(0, parseInt(reqCpu) || 0);

    // Step 1: Check if Request <= Need
    const needGpu = Math.max(0, p.max.gpu - p.allocated.gpu);
    const needRam = Math.max(0, p.max.ram - p.allocated.ram);
    const needCpu = Math.max(0, p.max.cpu - p.allocated.cpu);

    if (rGpu > needGpu || rRam > needRam || rCpu > needCpu) {
      setReqMessage("Error: Request exceeds process maximum need.");
      setReqMessageType("error");
      return;
    }

    // Step 2: Check if Request <= Available
    if (rGpu > availableResources.gpu || rRam > availableResources.ram || rCpu > availableResources.cpu) {
      setReqMessage("Error: Not enough available resources.");
      setReqMessageType("error");
      return;
    }

    // Step 3: Temporarily allocate requested resources
    const tempProcesses: Process[] = JSON.parse(JSON.stringify(processes));
    const tempP = tempProcesses.find(proc => proc.id === processId)!;
    tempP.allocated.gpu += rGpu;
    tempP.allocated.ram += rRam;
    tempP.allocated.cpu += rCpu;

    // Step 4: Run Safety test purely
    const isSafe = evaluateSafetyPure(tempProcesses, totalResources);

    if (isSafe) {
      // Step 5: System is Safe -> Grant
      setProcesses(tempProcesses);
      runBankersAlgorithm(tempProcesses);
      
      setReqMessage("Request Granted");
      setReqMessageType("success");
      
      // Clear fields
      setReqGpu("");
      setReqRam("");
      setReqCpu("");
    } else {
      // Step 6: System is Unsafe -> Rollback
      setReqMessage("Request Denied - System would enter unsafe state.");
      setReqMessageType("error");
    }
  };

  // Feature 2: Release Resources Mode helper
  const handleResourceRelease = (e: React.FormEvent) => {
    e.preventDefault();
    setRelMessage("");
    setRelMessageType("");

    const processId = processes.some(p => p.id === relProcessId) 
      ? relProcessId 
      : (processes[0]?.id || "");

    if (!processId) {
      setRelMessage("Error: No process selected.");
      setRelMessageType("error");
      return;
    }

    const p = processes.find(proc => proc.id === processId);
    if (!p) {
      setRelMessage("Error: Selected process not found.");
      setRelMessageType("error");
      return;
    }

    const rGpu = Math.max(0, parseInt(relGpu) || 0);
    const rRam = Math.max(0, parseInt(relRam) || 0);
    const rCpu = Math.max(0, parseInt(relCpu) || 0);

    // Validate: Release Amount <= Current Allocation
    if (rGpu > p.allocated.gpu || rRam > p.allocated.ram || rCpu > p.allocated.cpu) {
      setRelMessage("Cannot release more resources than allocated.");
      setRelMessageType("error");
      return;
    }

    // Process update
    const updatedProcesses = processes.map(proc => {
      if (proc.id === processId) {
        return {
          ...proc,
          allocated: {
            gpu: proc.allocated.gpu - rGpu,
            ram: proc.allocated.ram - rRam,
            cpu: proc.allocated.cpu - rCpu
          }
        };
      }
      return proc;
    });

    setProcesses(updatedProcesses);
    runBankersAlgorithm(updatedProcesses);

    setRelMessage("Resources Released Successfully");
    setRelMessageType("success");

    // Clear fields
    setRelGpu("");
    setRelRam("");
    setRelCpu("");
  };

  const currentReqProcessId = processes.some(p => p.id === reqProcessId) 
    ? reqProcessId 
    : (processes[0]?.id || "");

  const currentRelProcessId = processes.some(p => p.id === relProcessId) 
    ? relProcessId 
    : (processes[0]?.id || "");

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-4 md:p-8 selection:bg-blue-600 selection:text-white">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER SECTION */}
        <header className="border-b border-slate-800 pb-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
              AI GPU Resource Allocation Simulator
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-slate-800 px-3 py-1.5 rounded-md border border-slate-700 text-slate-300 font-mono">
              Vector: [GPU, RAM, CPU]
            </span>
          </div>
        </header>

        {/* 1. RESOURCE INPUT PANEL */}
        <section id="resource-input-panel" className={`bg-slate-950 p-5 rounded-lg border space-y-4 transition-colors ${
          validationErrors.hasError ? 'border-red-900 bg-slate-950' : 'border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-400">
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">1</span>
              <h2 className="font-bold text-sm uppercase tracking-wider text-white">Resource Input Panel</h2>
            </div>
            {validationErrors.hasError ? (
              <span className="text-sm font-semibold text-red-400 font-mono">⚠️ Allocations exceed total limits!</span>
            ) : (
              <span className="text-xs text-slate-500 font-mono italic">Enter total physical resources available</span>
            )}
          </div>

          <form onSubmit={handleApplyResourceChanges} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-400">Total GPUs (R1)</label>
              <input
                type="number"
                value={inputGpu}
                min="0"
                onChange={(e) => setInputGpu(e.target.value)}
                className={`w-full bg-slate-900 border rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-1 ${
                  inputErrors.gpu 
                    ? 'border-red-600 bg-red-950/20 text-red-200 focus:ring-red-500 focus:border-red-500' 
                    : 'border-slate-700 focus:ring-blue-500 focus:border-blue-500'
                }`}
              />
              {inputErrors.gpu && (
                <div className="text-[10px] text-red-400 font-mono mt-0.5">Allocated sum: {sumAllocated.gpu}</div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-400">Total RAM GB (R2)</label>
              <input
                type="number"
                value={inputRam}
                min="0"
                onChange={(e) => setInputRam(e.target.value)}
                className={`w-full bg-slate-900 border rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-1 ${
                  inputErrors.ram 
                    ? 'border-red-600 bg-red-950/20 text-red-200 focus:ring-red-500 focus:border-red-500' 
                    : 'border-slate-700 focus:ring-blue-500 focus:border-blue-500'
                }`}
              />
              {inputErrors.ram && (
                <div className="text-[10px] text-red-400 font-mono mt-0.5">Allocated sum: {sumAllocated.ram}</div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-400">Total CPU Cores (R3)</label>
              <input
                type="number"
                value={inputCpu}
                min="0"
                onChange={(e) => setInputCpu(e.target.value)}
                className={`w-full bg-slate-900 border rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-1 ${
                  inputErrors.cpu 
                    ? 'border-red-600 bg-red-950/20 text-red-200 focus:ring-red-500 focus:border-red-500' 
                    : 'border-slate-700 focus:ring-blue-500 focus:border-blue-500'
                }`}
              />
              {inputErrors.cpu && (
                <div className="text-[10px] text-red-400 font-mono mt-0.5">Allocated sum: {sumAllocated.cpu}</div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className={`flex-1 py-2 px-3 rounded text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer text-center text-white ${
                  inputErrors.hasError
                    ? 'bg-red-900 hover:bg-red-800 active:scale-95'
                    : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
                }`}
              >
                {inputErrors.hasError ? 'Apply Anyway' : 'Apply Changes'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-350 border border-slate-700 py-2 px-3 rounded text-xs font-semibold uppercase tracking-wider transition-all duration-150 cursor-pointer flex items-center justify-center"
                title="Reset simulation variables"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1" />
                Reset
              </button>
            </div>
          </form>

          <div className="pt-4 flex flex-wrap items-center gap-3 border-t border-slate-900">
            <span className="text-xs font-mono text-slate-400 font-semibold uppercase tracking-wider">Simulation Presets:</span>
            <button
              type="button"
              onClick={handleLoadSafeExample}
              className="bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800/40 text-emerald-400 hover:text-emerald-200 py-1.5 px-3 rounded text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer active:scale-95 shadow-sm"
              id="load-safe-preset"
            >
              Load Safe Example
            </button>
            <button
              type="button"
              onClick={handleLoadUnsafeExample}
              className="bg-red-950/40 hover:bg-red-900/30 border border-red-900/40 text-red-400 hover:text-red-200 py-1.5 px-3 rounded text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer active:scale-95 shadow-sm"
              id="load-unsafe-preset"
            >
              Load Unsafe Example
            </button>
          </div>
        </section>

        {/* 2. AVAILABLE RESOURCES PANEL */}
        <section id="available-resources-panel" className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-blue-400">
            <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">2</span>
            <h2 className="font-bold text-sm uppercase tracking-wider text-white">Available Resources Panel</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            {/* GPU CARD */}
            <div className={`p-4 rounded border flex flex-col justify-between space-y-2 transition-colors ${
              validationErrors.gpu 
                ? 'border-red-500 bg-red-950/25' 
                : 'border-slate-800 bg-slate-900/40'
            }`}>
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wide flex items-center justify-between">
                <span>Available GPU (R1)</span>
                {validationErrors.gpu && <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider animate-pulse flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" /> Exceeded</span>}
              </div>
              <div className="flex justify-between items-baseline">
                <span className={`text-2xl font-bold ${validationErrors.gpu ? 'text-red-400' : 'text-blue-400'}`}>
                  {availableResources.gpu}
                </span>
                <span className="text-xs text-slate-500">units available</span>
              </div>
              <div className="text-[10px] text-slate-500 border-t border-slate-800/60 pt-1.5 mt-1 flex justify-between">
                <span>Math: {totalResources.gpu} - {sumAllocated.gpu}</span>
                {validationErrors.gpu && <span className="text-red-400 font-bold">Negative pool error!</span>}
              </div>
            </div>

            {/* RAM CARD */}
            <div className={`p-4 rounded border flex flex-col justify-between space-y-2 transition-colors ${
              validationErrors.ram 
                ? 'border-red-500 bg-red-950/25' 
                : 'border-slate-800 bg-slate-900/40'
            }`}>
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wide flex items-center justify-between">
                <span>Available RAM (R2)</span>
                {validationErrors.ram && <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider animate-pulse flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" /> Exceeded</span>}
              </div>
              <div className="flex justify-between items-baseline">
                <span className={`text-2xl font-bold ${validationErrors.ram ? 'text-red-400' : 'text-blue-400'}`}>
                  {availableResources.ram} GB
                </span>
                <span className="text-xs text-slate-500">units available</span>
              </div>
              <div className="text-[10px] text-slate-500 border-t border-slate-800/60 pt-1.5 mt-1 flex justify-between">
                <span>Math: {totalResources.ram} - {sumAllocated.ram}</span>
                {validationErrors.ram && <span className="text-red-400 font-bold">Negative pool error!</span>}
              </div>
            </div>

            {/* CPU CARD */}
            <div className={`p-4 rounded border flex flex-col justify-between space-y-2 transition-colors ${
              validationErrors.cpu 
                ? 'border-red-500 bg-red-950/25' 
                : 'border-slate-800 bg-slate-900/40'
            }`}>
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wide flex items-center justify-between">
                <span>Available CPU (R3)</span>
                {validationErrors.cpu && <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider animate-pulse flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" /> Exceeded</span>}
              </div>
              <div className="flex justify-between items-baseline">
                <span className={`text-2xl font-bold ${validationErrors.cpu ? 'text-red-400' : 'text-blue-400'}`}>
                  {availableResources.cpu} Cores
                </span>
                <span className="text-xs text-slate-500">units available</span>
              </div>
              <div className="text-[10px] text-slate-500 border-t border-slate-800/60 pt-1.5 mt-1 flex justify-between">
                <span>Math: {totalResources.cpu} - {sumAllocated.cpu}</span>
                {validationErrors.cpu && <span className="text-red-400 font-bold">Negative pool error!</span>}
              </div>
            </div>
          </div>

          <div className="p-2.5 bg-slate-900/30 rounded border border-slate-800/40 text-center text-xs font-mono text-slate-400">
            Formula Applied: <strong className="text-blue-400">Available Vector</strong> = Total Resources Vector - Sum(Allocated Resources Vectors)
          </div>
        </section>

        {/* 3. PROCESS TABLE */}
        <section id="process-table" className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex items-center gap-2 text-blue-400">
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">3</span>
              <h2 className="font-bold text-sm uppercase tracking-wider text-white">Process Table</h2>
            </div>
            <button
              onClick={handleAddProcess}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-xs font-semibold rounded border border-slate-700 text-blue-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Process Queue Entry
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-slate-400 border-b border-slate-800 font-mono font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">PID</th>
                  <th className="py-3 px-4">Process name</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center bg-slate-900/40">Max GPUs</th>
                  <th className="py-3 px-4 text-center bg-slate-900/40">Max RAM</th>
                  <th className="py-3 px-4 text-center bg-slate-900/40">Max CPU</th>
                  <th className="py-3 px-4 text-center bg-slate-900/60 text-emerald-400">Allocated GPU</th>
                  <th className="py-3 px-4 text-center bg-slate-900/60 text-emerald-400">Allocated RAM</th>
                  <th className="py-3 px-4 text-center bg-slate-900/60 text-emerald-400">Allocated CPU</th>
                  <th className="py-3 px-4 text-center bg-slate-900/80 text-blue-300">Need GPU</th>
                  <th className="py-3 px-4 text-center bg-slate-900/80 text-blue-300">Need RAM</th>
                  <th className="py-3 px-4 text-center bg-slate-900/80 text-blue-300">Need CPU</th>
                  <th className="py-3 px-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono">
                {processes.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="text-center py-6 text-slate-500 font-sans italic">
                      There are no active processes in the queue. Click &quot;Add Process Queue Entry&quot; above to begin modeling.
                    </td>
                  </tr>
                ) : (
                  processes.map(p => {
                    const needGpu = Math.max(0, p.max.gpu - p.allocated.gpu);
                    const needRam = Math.max(0, p.max.ram - p.allocated.ram);
                    const needCpu = Math.max(0, p.max.cpu - p.allocated.cpu);
                    
                    const status = getProcessStatus(p.id);
                    const isStepCurrentlyExecuting = activeStepIndex !== null && simulationResult?.steps[activeStepIndex]?.processId === p.id;

                    return (
                      <tr 
                        key={p.id} 
                        className={`transition-all duration-150 ${
                          isStepCurrentlyExecuting 
                            ? 'bg-blue-950/60 font-bold border-y border-blue-500/40 shadow-[inset_0_0_8px_rgba(59,130,246,0.3)] text-white' 
                            : 'hover:bg-slate-900/50'
                        }`}
                      >
                        <td className="py-2.5 px-4 font-bold text-white text-sm">{p.id}</td>
                        <td className="py-2.5 px-4 min-w-[140px]">
                          <input
                            type="text"
                            value={p.name}
                            onChange={(e) => handleNameChange(p.id, e.target.value)}
                            className="bg-transparent text-slate-300 focus:outline-none border-b border-transparent focus:border-slate-600 font-sans text-xs w-full py-0.5"
                          />
                        </td>
                        
                        {/* Process Status Badge */}
                        <td className="py-2.5 px-2 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold rounded-full border tracking-wide transition-all ${status.colorClass}`}>
                            <span>{status.icon}</span>
                            <span>{status.label}</span>
                          </span>
                        </td>
                        
                        {/* Max Inputs */}
                        <td className="py-2 px-2 text-center bg-slate-900/20">
                          <input
                            type="number"
                            min="0"
                            value={p.max.gpu}
                            onChange={(e) => handleCellChange(p.id, 'max', 'gpu', e.target.value)}
                            className="w-12 bg-slate-900 border border-slate-700 text-center rounded px-1.5 py-1 text-xs text-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center bg-slate-900/20">
                          <input
                            type="number"
                            min="0"
                            value={p.max.ram}
                            onChange={(e) => handleCellChange(p.id, 'max', 'ram', e.target.value)}
                            className="w-12 bg-slate-900 border border-slate-700 text-center rounded px-1.5 py-1 text-xs text-white"
                          />
                        </td>
                        <td className="py-2 px-2 text-center bg-slate-900/20">
                          <input
                            type="number"
                            min="0"
                            value={p.max.cpu}
                            onChange={(e) => handleCellChange(p.id, 'max', 'cpu', e.target.value)}
                            className="w-12 bg-slate-900 border border-slate-700 text-center rounded px-1.5 py-1 text-xs text-white"
                          />
                        </td>

                        {/* Allocated Inputs */}
                        <td className={`py-2 px-2 text-center bg-slate-900/40 ${validationErrors.gpu ? 'bg-red-950/10' : ''}`}>
                          <input
                            type="number"
                            min="0"
                            value={p.allocated.gpu}
                            onChange={(e) => handleCellChange(p.id, 'allocated', 'gpu', e.target.value)}
                            className={`w-12 bg-slate-900 text-center rounded px-1.5 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-red-500 ${
                              validationErrors.gpu 
                                ? 'border border-red-500 text-red-400 bg-red-950/20' 
                                : 'border border-slate-700/60 text-emerald-300'
                            }`}
                          />
                        </td>
                        <td className={`py-2 px-2 text-center bg-slate-900/40 ${validationErrors.ram ? 'bg-red-950/10' : ''}`}>
                          <input
                            type="number"
                            min="0"
                            value={p.allocated.ram}
                            onChange={(e) => handleCellChange(p.id, 'allocated', 'ram', e.target.value)}
                            className={`w-12 bg-slate-900 text-center rounded px-1.5 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-red-500 ${
                              validationErrors.ram 
                                ? 'border border-red-500 text-red-400 bg-red-950/20' 
                                : 'border border-slate-700/60 text-emerald-300'
                            }`}
                          />
                        </td>
                        <td className={`py-2 px-2 text-center bg-slate-900/40 ${validationErrors.cpu ? 'bg-red-950/10' : ''}`}>
                          <input
                            type="number"
                            min="0"
                            value={p.allocated.cpu}
                            onChange={(e) => handleCellChange(p.id, 'allocated', 'cpu', e.target.value)}
                            className={`w-12 bg-slate-900 text-center rounded px-1.5 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-red-500 ${
                              validationErrors.cpu 
                                ? 'border border-red-500 text-red-400 bg-red-950/20' 
                                : 'border border-slate-700/60 text-emerald-300'
                            }`}
                          />
                        </td>

                        {/* Computed Needs Display (Max - Allocated) */}
                        <td className="py-2.5 px-3 text-center font-bold text-blue-400 bg-slate-900/60 border-l border-slate-800">
                          {needGpu}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-blue-400 bg-slate-900/60">
                          {needRam}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-blue-400 bg-slate-900/60 pr-4">
                          {needCpu}
                        </td>

                        {/* Drop Row button */}
                        <td className="py-2 px-4 text-right">
                          <button
                            onClick={() => handleDeleteProcess(p.id)}
                            className="p-1 px-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                            title={`Delete ${p.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="text-[11px] text-slate-500 font-mono mt-1 text-right">
            *Formula: <strong className="text-blue-400">Need Column</strong> is calculated dynamically as <strong className="text-slate-300">Max Demand - Allocation</strong>
          </div>
        </section>

        {/* 4. MATRICES SECTION */}
        <section id="matrices-section" className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-blue-400">
            <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">4</span>
            <h2 className="font-bold text-sm uppercase tracking-wider text-white">System Algebraic Matrices Section</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* A. Allocation Matrix */}
            <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex flex-col space-y-2">
              <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider pb-1.5 border-b border-slate-800 flex justify-between">
                <span>A. Allocation Matrix</span>
                <span className="text-slate-500">[R1, R2, R3]</span>
              </h3>
              <div className="space-y-1 font-mono text-sm leading-relaxed pt-2">
                {processes.length === 0 ? (
                  <div className="text-xs text-slate-500 italic text-center py-4">No active processes</div>
                ) : (
                  processes.map(p => (
                    <div key={p.id} className="flex justify-between hover:bg-slate-850/60 px-1 rounded transition-colors">
                      <span className="text-slate-400 text-xs font-semibold">{p.id}:</span>
                      <span className="text-emerald-300 font-bold bg-slate-950/80 px-2 rounded ml-2">
                        [ {p.allocated.gpu}, {p.allocated.ram}, {p.allocated.cpu} ]
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* B. Max Matrix */}
            <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex flex-col space-y-2">
              <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider pb-1.5 border-b border-slate-800 flex justify-between">
                <span>B. Max Matrix</span>
                <span className="text-slate-500">[R1, R2, R3]</span>
              </h3>
              <div className="space-y-1 font-mono text-sm leading-relaxed pt-2">
                {processes.length === 0 ? (
                  <div className="text-xs text-slate-500 italic text-center py-4">No active processes</div>
                ) : (
                  processes.map(p => (
                    <div key={p.id} className="flex justify-between hover:bg-slate-850/60 px-1 rounded transition-colors">
                      <span className="text-slate-400 text-xs font-semibold">{p.id}:</span>
                      <span className="text-white bg-slate-950/80 px-2 rounded ml-2">
                        [ {p.max.gpu}, {p.max.ram}, {p.max.cpu} ]
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* C. Need Matrix */}
            <div className="bg-slate-900/50 p-4 rounded border border-slate-800 flex flex-col space-y-2">
              <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider pb-1.5 border-b border-slate-800 flex justify-between">
                <span>C. Need Matrix</span>
                <span className="text-slate-500">[R1, R2, R3]</span>
              </h3>
              <div className="space-y-1 font-mono text-sm leading-relaxed pt-2">
                {processes.length === 0 ? (
                  <div className="text-xs text-slate-500 italic text-center py-4">No active processes</div>
                ) : (
                  processes.map(p => (
                    <div key={p.id} className="flex justify-between hover:bg-slate-850/60 px-1 rounded transition-colors">
                      <span className="text-slate-400 text-xs font-semibold">{p.id}:</span>
                      <span className="text-blue-400 font-bold bg-slate-950/80 px-2 rounded ml-2">
                        [ {Math.max(0, p.max.gpu - p.allocated.gpu)}, {Math.max(0, p.max.ram - p.allocated.ram)}, {Math.max(0, p.max.cpu - p.allocated.cpu)} ]
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* D. Available Matrix (or Vector) */}
            <div className={`p-4 rounded border flex flex-col space-y-2 transition-colors ${
              validationErrors.hasError ? 'border-red-900 bg-red-950/5' : 'border-slate-800 bg-slate-900/50'
            }`}>
              <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider pb-1.5 border-b border-slate-800 flex justify-between">
                <span>D. Available Vector</span>
                <span className="text-slate-500">[R1, R2, R3]</span>
              </h3>
              <div className="flex flex-col justify-center items-center flex-1 space-y-2 py-4">
                <span className="text-slate-500 font-sans text-xs">Current system idle pool:</span>
                <span className={`text-xl font-bold font-mono tracking-wider bg-slate-950 border py-1.5 px-4 rounded-md ${
                  validationErrors.hasError 
                    ? 'text-red-400 border-red-500/50 animate-pulse' 
                    : 'text-blue-400 border-slate-800'
                }`}>
                  [ {availableResources.gpu}, {availableResources.ram}, {availableResources.cpu} ]
                </span>
                <span className="text-[10px] text-slate-500 font-mono text-center">
                  {validationErrors.hasError ? '⚠️ Invalid Negative Resources' : 'Calculated dynamically'}
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* NEW: RESOURCE REQUEST & RESOURCE RELEASE SECTIONS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* RESOURCE REQUEST MODE */}
          <section id="resource-request-section" className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-blue-400">
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">RF1</span>
              <h2 className="font-bold text-sm uppercase tracking-wider text-white">Resource Request</h2>
            </div>
            
            <form onSubmit={handleResourceRequest} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-400">Select Process</label>
                <select
                  value={currentReqProcessId}
                  onChange={(e) => setReqProcessId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/60 rounded px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {processes.length === 0 ? (
                    <option value="">No Active Processes</option>
                  ) : (
                    processes.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.id} - {p.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-slate-400">Requested GPU</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={reqGpu}
                    onChange={(e) => setReqGpu(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-slate-400">Requested RAM</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={reqRam}
                    onChange={(e) => setReqRam(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-slate-400">Requested CPU</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={reqCpu}
                    onChange={(e) => setReqCpu(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={processes.length === 0}
                className={`w-full py-2 px-4 text-xs font-bold uppercase tracking-wider rounded transition-all text-white ${
                  processes.length === 0
                    ? 'bg-slate-850 border border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                    : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98] cursor-pointer shadow-md'
                }`}
              >
                Request Resources
              </button>
            </form>

            {reqMessage && (
              <div className={`p-3 rounded text-xs font-mono text-center border font-semibold ${
                reqMessageType === 'success'
                  ? 'bg-emerald-950/40 border-emerald-800 text-emerald-400'
                  : 'bg-red-955/20 border-red-900/60 text-red-400'
              }`}>
                {reqMessage}
              </div>
            )}
          </section>

          {/* RESOURCE RELEASE MODE */}
          <section id="resource-release-section" className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-emerald-950 text-emerald-400 rounded border border-emerald-800/40">RF2</span>
              <h2 className="font-bold text-sm uppercase tracking-wider text-white">Release Resources</h2>
            </div>

            <form onSubmit={handleResourceRelease} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-400">Select Process</label>
                <select
                  value={currentRelProcessId}
                  onChange={(e) => setRelProcessId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/60 rounded px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {processes.length === 0 ? (
                    <option value="">No Active Processes</option>
                  ) : (
                    processes.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.id} - {p.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-slate-400">Release GPU</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={relGpu}
                    onChange={(e) => setRelGpu(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-slate-400">Release RAM</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={relRam}
                    onChange={(e) => setRelRam(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-slate-400">Release CPU</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={relCpu}
                    onChange={(e) => setRelCpu(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={processes.length === 0}
                className={`w-full py-2 px-4 text-xs font-bold uppercase tracking-wider rounded transition-all text-white ${
                  processes.length === 0
                    ? 'bg-slate-850 border border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                    : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] cursor-pointer shadow-md'
                }`}
              >
                Release Resources
              </button>
            </form>

            {relMessage && (
              <div className={`p-3 rounded text-xs font-mono text-center border font-semibold ${
                relMessageType === 'success'
                  ? 'bg-emerald-950/40 border-emerald-800 text-emerald-400'
                  : 'bg-red-955/20 border-red-900/60 text-red-400'
              }`}>
                {relMessage}
              </div>
            )}
          </section>
        </div>

        {/* FEATURE 3: RESOURCE ALLOCATION GRAPH (RAG) */}
        <section id="resource-allocation-graph-section" className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-400">
              <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">RF3</span>
              <h2 className="font-bold text-sm uppercase tracking-wider text-white">Resource Allocation Graph</h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800/60">
              Visual Directed Multigraph
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
            This graph maps system resources visually. Circular nodes display active operating processes (Blue). 
            Rectangular nodes display system resource pools (Green). Directed gray connections represent requests and allocations:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono pb-2">
            <div className="flex items-center gap-2 bg-slate-900/60 p-2.5 border border-slate-800/45 rounded-md">
              <span className="text-emerald-400 font-extrabold shrink-0">Allocation Edge (Resource → Process):</span>
              <span className="text-slate-300">Shows current holding capacity of processes.</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/60 p-2.5 border border-slate-800/45 rounded-md">
              <span className="text-blue-400 font-extrabold shrink-0">Request Edge (Process → Resource):</span>
              <span className="text-slate-300">Outstanding remaining demand (Need Matrix contents).</span>
            </div>
          </div>

          <div className="bg-slate-910 border border-slate-800 rounded-lg p-4 overflow-x-auto flex justify-center">
            {processes.length === 0 ? (
              <div className="py-12 text-slate-500 font-sans italic text-sm text-center">
                No active processes found. Add a process to see visual graph projections.
              </div>
            ) : (
              (() => {
                const N = processes.length;
                const dynamicHeight = Math.max(300, N * 75);
                const width = 680;
                
                // Coordinates calculation helper
                const getProcY = (i: number) => {
                  if (N <= 1) return dynamicHeight / 2;
                  const padding = 45;
                  return padding + (i * (dynamicHeight - 2 * padding)) / (N - 1);
                };

                const getResY = (j: number) => {
                  return 45 + j * ((dynamicHeight - 90) / 2);
                };

                const activeAnimatingProcessId = activeStepIndex !== null 
                  ? simulationResult?.steps[activeStepIndex]?.processId 
                  : null;

                return (
                  <svg 
                    width={width} 
                    height={dynamicHeight} 
                    viewBox={`0 0 ${width} ${dynamicHeight}`} 
                    className="max-w-full select-none"
                  >
                    <defs>
                      <marker 
                        id="rag-arrow" 
                        viewBox="0 0 10 10" 
                        refX="10" 
                        refY="5" 
                        markerWidth="6" 
                        markerHeight="6" 
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                      </marker>
                    </defs>

                    {/* CONNECTIONS (EDGES) */}
                    {processes.map((p, i) => {
                      const pY = getProcY(i);
                      const pX = 140;
                      const pRadius = 24;

                      const resources = [
                        { key: 'gpu' as const, idx: 0 },
                        { key: 'ram' as const, idx: 1 },
                        { key: 'cpu' as const, idx: 2 }
                      ];

                      return resources.map(({ key, idx }) => {
                        const rY = getResY(idx);
                        const rX = 520;
                        const rWidth = 110;

                        const allocVal = p.allocated[key];
                        const needVal = Math.max(0, p.max[key] - p.allocated[key]);

                        const edges = [];

                        // Allocation edge: Resource -> Process (curves upwards)
                        if (allocVal > 0) {
                          const startX = rX - rWidth / 2;
                          const startY = rY;
                          const endY = pY;
                          const endX = pX + pRadius;

                          const midX = (startX + endX) / 2;
                          const midY = (startY + endY) / 2 - 25;

                          edges.push(
                            <g key={`alloc-${p.id}-${key}`}>
                              <path
                                d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                                fill="none"
                                stroke="#475569"
                                strokeWidth="1.5"
                                markerEnd="url(#rag-arrow)"
                                className="transition-all duration-300"
                              />
                              <rect
                                x={midX - 22}
                                y={midY - 8}
                                width="44"
                                height="15"
                                rx="3"
                                fill="#0f172a"
                                className="stroke-slate-850 stroke-[0.5]"
                              />
                              <text
                                x={midX}
                                y={midY + 3}
                                textAnchor="middle"
                                className="fill-emerald-400 font-bold font-mono"
                                fontSize="9px"
                              >
                                {allocVal}
                              </text>
                            </g>
                          );
                        }

                        // Request edge: Process -> Resource (curves downwards)
                        if (needVal > 0) {
                          const startX = pX + pRadius;
                          const startY = pY;
                          const endY = rY;
                          const endX = rX - rWidth / 2;

                          const midX = (startX + endX) / 2;
                          const midY = (startY + endY) / 2 + 25;

                          edges.push(
                            <g key={`need-${p.id}-${key}`}>
                              <path
                                d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                                fill="none"
                                stroke="#475569"
                                strokeWidth="1.5"
                                markerEnd="url(#rag-arrow)"
                                className="transition-all duration-300"
                              />
                              <rect
                                x={midX - 22}
                                y={midY - 8}
                                width="44"
                                height="15"
                                rx="3"
                                fill="#0f172a"
                                className="stroke-slate-850 stroke-[0.5]"
                              />
                              <text
                                x={midX}
                                y={midY + 3}
                                textAnchor="middle"
                                className="fill-blue-400 font-bold font-mono"
                                fontSize="9px"
                              >
                                {needVal}
                              </text>
                            </g>
                          );
                        }

                        return edges;
                      });
                    })}

                    {/* PROCESSES (CIRCLES) */}
                    {processes.map((p, i) => {
                      const pY = getProcY(i);
                      const isExecutingNow = p.id === activeAnimatingProcessId;

                      return (
                        <g key={`node-proc-${p.id}`} className="transition-all duration-300">
                          {/* Outer glowing border for executing process */}
                          {isExecutingNow && (
                            <circle
                              cx="140"
                              cy={pY}
                              r="28"
                              fill="none"
                              stroke="#3b82f6"
                              strokeWidth="2"
                              className="animate-ping opacity-60"
                            />
                          )}

                          {/* Process descriptive label on left */}
                          <text
                            x="100"
                            y={pY + 3}
                            textAnchor="end"
                            className="fill-slate-400 font-sans font-medium hover:fill-slate-200 transition-colors cursor-pointer"
                            fontSize="10px"
                          >
                            {p.name}
                          </text>

                          {/* Base Circle */}
                          <circle
                            cx="140"
                            cy={pY}
                            r="24"
                            fill="#0f172a"
                            stroke={isExecutingNow ? '#60a5fa' : '#3b82f6'}
                            strokeWidth={isExecutingNow ? 3.5 : 2}
                          />

                          {/* Inside circle text */}
                          <text
                            x="140"
                            y={pY + 4}
                            textAnchor="middle"
                            className="fill-white font-bold font-mono"
                            fontSize="11px"
                          >
                            {p.id}
                          </text>
                        </g>
                      );
                    })}

                    {/* RESOURCES (RECTANGLES) */}
                    {[
                      { title: 'GPU (R1)', key: 'gpu', avail: availableResources.gpu, color: '#34d399', idx: 0 },
                      { title: 'RAM (R2)', key: 'ram', avail: `${availableResources.ram}GB`, color: '#34d399', idx: 1 },
                      { title: 'CPU (R3)', key: 'cpu', avail: `${availableResources.cpu}C`, color: '#34d399', idx: 2 }
                    ].map(({ title, avail, idx }) => {
                      const rY = getResY(idx);
                      const rX = 520;
                      return (
                        <g key={`node-res-${idx}`}>
                          {/* Base shadow background rect */}
                          <rect
                            x={rX - 55}
                            y={rY - 23}
                            width="110"
                            height="46"
                            rx="6"
                            fill="#022c22"
                            stroke="#10b981"
                            strokeWidth="2"
                            className="transition-colors duration-300"
                          />
                          
                          {/* Inner title text */}
                          <text
                            x={rX}
                            y={rY - 5}
                            textAnchor="middle"
                            className="fill-white font-bold font-mono"
                            fontSize="11px"
                          >
                            {title}
                          </text>

                          {/* Available pool count text */}
                          <text
                            x={rX}
                            y={rY + 11}
                            textAnchor="middle"
                            className="fill-emerald-400 font-extrabold font-mono"
                            fontSize="10px"
                          >
                            Avail: {avail}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                );
              })()
            )}
          </div>
        </section>

        {/* 5. RUN BANKER'S ALGORITHM SECTION */}
        <div className="space-y-4">
          {validationErrors.hasError && (
            <div className="bg-red-950/40 border border-red-800 rounded-lg p-4 space-y-2 text-red-200">
              <div className="flex items-center gap-2 font-bold font-mono text-sm text-red-350">
                <AlertTriangle className="w-5 h-5 text-red-500 stroke-[2.5]" />
                SYSTEM VALIDATION ERROR: ALLOCATION EXCEEDS SYSTEM PHYSICAL CAPACITY
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                The total allocated resources exceed the physical capacity set in the Resource Input Panel, causing system available resources to drop below zero. Under the rules of Banker's Algorithm, available pool sizes must never be negative. Fix these fields before Safety Analysis can proceed:
              </p>
              <ul className="list-disc list-inside text-xs font-mono pl-1 space-y-1 text-red-400">
                {validationErrors.gpu && <li>GPU Allocation ({sumAllocated.gpu}) exceeds Total physical GPUs ({totalResources.gpu}) by {sumAllocated.gpu - totalResources.gpu} units!</li>}
                {validationErrors.ram && <li>RAM Allocation ({sumAllocated.ram} GB) exceeds Total physical RAM ({totalResources.ram} GB) by {sumAllocated.ram - totalResources.ram} GB!</li>}
                {validationErrors.cpu && <li>CPU Allocation ({sumAllocated.cpu} Cores) exceeds Total physical CPU Cores ({totalResources.cpu}) by {sumAllocated.cpu - totalResources.cpu} cores!</li>}
              </ul>
            </div>
          )}

          <section id="run-algorithm-section" className={`p-5 rounded-lg border flex flex-col md:flex-row justify-between items-center gap-4 transition-colors ${
            validationErrors.hasError ? 'bg-slate-950 border-red-900/60' : 'bg-slate-950 border-slate-800'
          }`}>
            <div className="space-y-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-blue-400">
                <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">5</span>
                <h2 className="font-bold text-sm uppercase tracking-wider text-white">Safety Analysis Controls</h2>
              </div>
              <p className="text-xs text-slate-400">Run the Banker&apos;s Safety evaluation step-by-step to calculate execution paths or detect deadlocks.</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => {
                  setHasRun(false);
                  setSimulationResult(null);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold rounded cursor-pointer transition-colors"
              >
                Reset Simulation Outputs
              </button>
              <button
                disabled={validationErrors.hasError}
                onClick={runBankersAlgorithm}
                className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded flex items-center gap-1.5 transition-all text-white ${
                  validationErrors.hasError
                    ? 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed opacity-50'
                    : 'bg-green-700 hover:bg-green-600 active:scale-95 shadow-md cursor-pointer'
                }`}
                title={validationErrors.hasError ? "Resolve validation errors first" : "Run Safety Check"}
              >
                <Play className="w-3.5 h-3.5" />
                Run Banker&apos;s Algorithm
              </button>
            </div>
          </section>
        </div>

        {/* 6. SAFE SEQUENCE OUTPUT & 7. STEP-BY-STEP PANEL */}
        {hasRun && simulationResult && (
          <section id="algorithm-results" className="space-y-6">
            
            {/* 6. SAFE SEQUENCE OUTPUT */}
            <div className={`p-5 rounded-lg border transition-all ${
              simulationResult.isSafe 
                ? 'bg-slate-950 border-green-800/80 text-green-200' 
                : 'bg-red-955/20 border-red-500/80 text-red-200'
            }`}>
              {simulationResult.isSafe ? (
                <div className="space-y-4 font-sans">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-400 stroke-[2.5]" />
                    <h3 className="font-mono font-bold text-sm text-white uppercase tracking-wider">
                      Safe Sequence Output Panel
                    </h3>
                  </div>
                  
                  <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                    The Banker's safety algorithm completed successfully. The system is in a <strong className="text-emerald-400">safe state</strong> because an execution sequence exists where each process can be run to completion without deadlock.
                  </p>

                  <div className="pt-2">
                    <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block mb-3">
                      Order of Safe Execution Sequence (Left to Right):
                    </span>
                    
                    <div className="flex flex-wrap items-center gap-3">
                      {simulationResult.safeSequence.map((seqId, idx) => {
                        const proc = processes.find(p => p.id === seqId);
                        const procName = proc ? proc.name : `Process ${seqId}`;
                        
                        return (
                          <React.Fragment key={seqId}>
                            {/* Process Card */}
                            <div className="bg-slate-900 border border-blue-900/60 rounded-md p-3 min-w-[150px] shadow-sm flex flex-col space-y-1 hover:border-blue-500 hover:bg-slate-850/40 transition-all">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] text-blue-400 font-bold font-mono bg-blue-950/80 border border-blue-900/40 px-1.5 py-0.5 rounded">
                                  #{idx + 1}
                                </span>
                                <span className="text-xs font-mono font-black text-white">{seqId}</span>
                              </div>
                              <div className="text-xs font-sans text-slate-200 font-semibold pt-1">
                                {procName}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-800/80 mt-1 flex justify-between">
                                <span>Max:</span>
                                <span>[{proc?.max.gpu}, {proc?.max.ram}, {proc?.max.cpu}]</span>
                              </div>
                            </div>

                            {/* Connection Arrow */}
                            {idx < simulationResult.safeSequence.length - 1 && (
                              <div className="flex items-center justify-center text-blue-400 animate-pulse px-1">
                                <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                              </div>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  <div className="text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 p-2.5 rounded-md mt-2 flex items-center gap-2 font-mono">
                    <span className="w-2 h-2 rounded-full bg-emerald-450 animate-ping shrink-0"></span>
                    <span>Standard OS Safe Sequence Format: <strong className="text-white font-black">{simulationResult.safeSequence.join(' → ')}</strong></span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 font-sans">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-red-500 stroke-[2.5]" />
                    <h3 className="font-mono font-bold text-sm text-white uppercase tracking-wider">
                      UNSAFE STATE DETECTED - NO SAFE SEQUENCE EXISTS!
                    </h3>
                  </div>

                  <div className="p-4 bg-red-950/50 border border-red-500/40 rounded-lg space-y-3">
                    <h4 className="text-xs font-bold font-mono text-red-300">Why does a safe sequence not exist?</h4>
                    <p className="text-sm font-semibold text-red-100 leading-relaxed border-l-2 border-red-500 pl-3 py-1 bg-red-950/30 rounded-r">
                      No process can proceed because every remaining process requires more resources than currently available.
                    </p>
                    <p className="text-xs text-red-200/95 leading-relaxed">
                      Dijkstra's Banker's Safety Algorithm was unable to solve an execution sequence. 
                      None of the remaining, unfinished workflows ({processes.filter(p => !simulationResult.steps.map(s => s.processId).includes(p.id)).map(p => p.id).join(', ') || 'all'}) 
                      have an outstanding resource Requirement vector (Need Matrix) that can be satisfied by the current system Idle pool (Available Vector).
                    </p>
                    <p className="text-xs text-red-200/90 leading-relaxed font-mono">
                      Current Available idle capacity is: <strong>[{availableResources.gpu}, {availableResources.ram}, {availableResources.cpu}]</strong>. 
                      Any request for maximum remaining resources from these stalled tasks at this timestamp would trigger a system deadlock (mutual dependency deadlock).
                    </p>
                  </div>

                  <div className="text-[11px] font-mono border-t border-red-900/40 pt-2 text-red-400">
                    * OS Textbook Advice: To recover from this state, either adjust the allocations to release locked resources, or expand the total physical pool of available resources.
                  </div>
                </div>
              )}
            </div>

            {/* 7. STEP-BY-STEP EXECUTION PANEL */}
            <div className="bg-slate-950 p-5 rounded-lg border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-blue-400">
                  <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-blue-950 rounded border border-blue-800/40">7</span>
                  <h2 className="font-bold text-sm uppercase tracking-wider text-white">Step-by-Step Execution Trace</h2>
                </div>
                <span className="text-xs text-slate-400 font-mono">Mathematical Verification logs</span>
              </div>

              {simulationResult.steps.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No execution steps were able to proceed safely. Resource constraints starved the safe solver.</p>
              ) : (
                <div className="space-y-6">
                  {simulationResult.steps.map((st, idx) => (
                    <div 
                      key={`${st.processId}-${idx}`} 
                      className={`border-l-4 pl-4 py-3 space-y-3 transition-all rounded-r ${
                        st.passed 
                          ? 'border-emerald-500 bg-slate-950/20 hover:bg-slate-900/30' 
                          : 'border-red-500 bg-red-950/5 hover:bg-red-950/10'
                      }`}
                    >
                      <div className="text-xs font-bold font-mono flex items-center justify-between">
                        <span className={st.passed ? 'text-emerald-400' : 'text-red-400'}>
                          STEP {st.stepIndex}: {st.passed ? 'SUCCESSFUL EXECUTION' : 'STALLED / REJECTED'}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide border ${
                          st.passed 
                            ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/40' 
                            : 'bg-red-950/80 text-red-400 border-red-900/40'
                        }`}>
                          {st.processId} ({st.processName})
                        </span>
                      </div>

                      {/* Literal Textbook Log Representation */}
                      <div className="font-mono text-xs bg-slate-900/80 p-4 rounded border border-slate-800/60 leading-relaxed space-y-4">
                        <div className="space-y-1">
                          <div className="text-slate-400 font-bold">
                            Step {st.stepIndex}:
                          </div>
                          <div className="text-white">
                            <span className="text-blue-300">{st.processId} Need</span> = [{st.need.gpu}, {st.need.ram}, {st.need.cpu}]
                          </div>
                          <div className="text-slate-300">
                            Available = [{st.availableBefore.gpu}, {st.availableBefore.ram}, {st.availableBefore.cpu}]
                          </div>
                          <div className={st.passed ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                            {st.passed ? 'Condition satisfied.' : 'Condition failed (Need > Available).'}
                          </div>
                        </div>

                        <div className="space-y-1 border-t border-slate-800/60 pt-3">
                          <div className={st.passed ? 'text-emerald-300 font-medium' : 'text-red-300 font-medium'}>
                            {st.passed ? `${st.processId} executes.` : `${st.processId} cannot execute.`}
                          </div>
                        </div>

                        <div className="space-y-3 border-t border-slate-800/60 pt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div>
                            <div className="text-slate-400 font-bold">Resources released:</div>
                            <div className="text-emerald-400 text-sm font-bold mt-0.5">
                              [{st.passed ? `${st.allocatedReleased.gpu}, ${st.allocatedReleased.ram}, ${st.allocatedReleased.cpu}` : '0, 0, 0'}]
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400 font-bold">New Available:</div>
                            <div className="text-blue-400 text-sm font-bold mt-0.5">
                              [{st.availableAfter.gpu}, {st.availableAfter.ram}, {st.availableAfter.cpu}]
                            </div>
                          </div>
                        </div>

                        {!st.passed && (
                          <div className="bg-red-950/40 border border-red-900/40 p-2.5 rounded text-[11px] text-red-350 flex items-start gap-1.5 mt-2 font-sans">
                            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                            <span>
                              <strong>Failure Catalyst:</strong> Process <strong>{st.processId}</strong> caused the safety algorithm to fail because its current process resource requirement exceeds the available system capacity limit.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {simulationResult.isSafe ? (
                    <div className="p-3 bg-green-950/10 border border-green-800/40 rounded text-xs font-mono text-center text-green-300">
                      ✔ Safety test complete. All {processes.length} processes successfully processed. Safe sequence output was generated.
                    </div>
                  ) : (
                    <div className="p-3 bg-red-950/10 border border-red-900/30 rounded text-xs font-mono text-center text-slate-400">
                      ⚠ safety verification halted. Remaining processes are deadlocked due to resource starvation.
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* BOTTOM VIVA HELPER */}
        <footer className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 font-mono space-y-1">
          <div>Operating Systems Lab Mini-Project Simulator | Edsger Dijkstra Safety Proof</div>
          <div>All matrix recalculations are performed in real-time. No background cloud data is mocked.</div>
        </footer>

      </div>
    </div>
  );
}
