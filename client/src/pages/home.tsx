import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Building2,
  CreditCard,
  Landmark,
  Package,
  Loader2,
  Home,
  Trash2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Heart,
  UserCheck,
  UserX,
  Megaphone,
  Hospital,
  Stethoscope,
  Brain,
  Bed,
  Activity,
  Shield,
  Building,
  Pill,
  BadgeDollarSign,
  Handshake,
  FileText,
  Scale,
  HeartPulse,
  BookOpen,
  MapPin,
  Tablets,
  Syringe,
  Laptop,
  Smartphone,
  Wrench,
  Info,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Lightbulb,
} from "lucide-react";
import {
  formatChartData,
  getImpactLabel,
  getImpactColor,
  getScoreGradientColor,
  getRandomQuote,
  SUB_STAKEHOLDER_CONFIG,
  getDotSize,
  getPowerLabel,
} from "../../../src/utils";
import type { Scenario } from "../../../src/types";
import { apiRequest } from "@/lib/queryClient";
import { SUB_STAKEHOLDER_DETAILS } from "../../../shared/subStakeholderDetails";
import { SubStakeholderDetailDialog } from "@/components/SubStakeholderDetailDialog";
import { PowerDisplayPanel } from "@/components/PowerDisplayPanel";
import { ImpactScoreLegend } from "@/components/ImpactScoreLegend";
import {
  calculateAggregatePower,
  getActivePowerDimension,
} from "../../../src/utils/powerUtils";
import { POWER_PROFILES } from "../../../shared/powerProfiles";
import {
  mainPowerConstraints,
  subPowerConstraints,
} from "../../../shared/powerConstraints";
import {
  cycleToNextPowerState,
  cycleToPreviousPowerState,
  applyPowerRebalancing,
  POWER_STEPS,
  type StakeholderId,
  type PowerLevels,
  type PowerRelationships,
} from "../../../shared/powerModel";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

// Utility function to remove power score references from text (but preserve "power" used in context)
const stripPowerReferences = (text: string): string => {
  if (!text) return text;

  // Only remove explicit power SCORE references, not contextual usage of "power"
  return text
    .replace(/\s*\([0-9]+\)/g, "") // Remove standalone numbers in parentheses like (3) or (7)
    .replace(/\s*power\s+\([0-9]+\)/gi, "") // Remove "power (7)" patterns
    .replace(/\s*position\s+\([0-9]+\)/gi, "") // Remove "position (7)" patterns
    .replace(/\b(high|low|medium|strong|weak)\s+power,/gi, ",") // Remove "High power," at start of sentence
    .replace(/^(high|low|medium|strong|weak)\s+power\s+/gi, "") // Remove "High power " at very beginning
    .replace(/,\s+(high|low|medium|strong|weak)\s+power\b/gi, "") // Remove ", high power" in middle
    .replace(/\bpower\s+score\s+(of\s+)?[0-9]+/gi, "") // Remove "power score 8", "power score of 7"
    .replace(/\bpower\s+level\s+(of\s+)?[0-9]+/gi, "") // Remove "power level 8"
    .replace(/\bpower\s+rating\s+(of\s+)?[0-9]+/gi, "") // Remove "power rating 8"
    .replace(/\b[0-9]+\s+out\s+of\s+[0-9]+/gi, "") // Remove "8 out of 10", "3 out of 10", etc.
    .replace(/\s+,/g, ",") // Clean up spacing before commas
    .replace(/,\s*,/g, ",") // Remove double commas
    .replace(/\s{2,}/g, " ") // Collapse multiple spaces
    .replace(/^,\s*/, "") // Remove leading comma
    .trim(); // Remove leading/trailing whitespace
};

// Helper function to convert numeric power to PowerProfile object
const numericPowerToProfile = (power: number): PowerProfile => {
  return {
    policyPower: power,
    marketPower: power,
    operationalPower: power,
    publicPower: power,
    regulatoryPower: power,
  };
};

// Helper function to ensure value is a PowerProfile
const ensurePowerProfile = (value: number | PowerProfile | undefined, defaultValue: number): PowerProfile => {
  if (!value) return numericPowerToProfile(defaultValue);
  if (typeof value === 'number') return numericPowerToProfile(value);
  return value;
};

export default function HomePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [currentScenarioId, setCurrentScenarioId] = useState("");
  const [timeframe, setTimeframe] = useState<
    "immediate" | "fiveYear" | "tenYear"
  >("immediate");
  const [viewMode, setViewMode] = useState("main");
  const [loadingQuote, setLoadingQuote] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [formData, setFormData] = useState({
    description: "",
    changeDrivers: [] as string[],
  });
  const [showAdvancedFields, setShowAdvancedFields] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showExamples, setShowExamples] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loadingSubStakeholder, setLoadingSubStakeholder] = useState<
    string | null
  >(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set()); // Track which cards are expanded on mobile
  const [currentPower, setCurrentPower] = useState<Record<string, number | PowerProfile>>({});
  const [adjustedImpacts, setAdjustedImpacts] = useState<any>(null);
  const [powerRelationships, setPowerRelationships] =
    useState<PowerRelationships | null>(null);
  const [powerAdjustmentQueue, setPowerAdjustmentQueue] = useState<
    Array<{ stakeholder: string; delta: number }>
  >([]);
  const [affectedStakeholders, setAffectedStakeholders] = useState<Set<string>>(
    new Set(),
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [powerChangeTooltip, setPowerChangeTooltip] = useState<{
    x: number;
    y: number;
    change: string;
    visible: boolean;
  } | null>(null);
  const [isPowerModified, setIsPowerModified] = useState(false);
  const [showKeyInsights, setShowKeyInsights] = useState(true);
  const [detailDialogOpen, setDetailDialogOpen] = useState<{
    mainStakeholder: string;
    subStakeholderKey: string;
  } | null>(null);
  const [powerPanelStakeholder, setPowerPanelStakeholder] = useState<string | null>(null);
  const [powerPanelOpen, setPowerPanelOpen] = useState(false);
  const [powerPanelPinned, setPowerPanelPinned] = useState(false);
  const [powerPanelPosition, setPowerPanelPosition] = useState<{ x: number; y: number } | null>(null);
  
  // Timeframe caching for on-demand loading
  const [timeframeCache, setTimeframeCache] = useState<Record<string, any>>({});

  // Detect mobile viewport - check on every render for reliability
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  const { data: scenarios = [] } = useQuery({
    queryKey: ["/api/scenarios"],
  });

  // Filter and group scenarios: show pre-seeded + only user's localStorage scenarios
  const filteredAndGroupedScenarios = useMemo(() => {
    let userScenarioIds: string[] = [];
    try {
      userScenarioIds = JSON.parse(
        localStorage.getItem("userScenarioIds") || "[]",
      );
    } catch (error) {
      console.error(
        "Failed to load user scenario IDs from localStorage:",
        error,
      );
    }

    // Filter: pre-seeded (ps_, ex_) + user's localStorage scenarios
    const filtered = scenarios.filter((s: any) => {
      const isPreSeeded = s.id.startsWith("ps_") || s.id.startsWith("ex_");
      const isUserGenerated = userScenarioIds.includes(s.id);
      return isPreSeeded || isUserGenerated;
    });

    // Group by category
    const grouped: Record<string, any[]> = {
      "Regulatory-Driven": [],
      "Market-Driven": [],
      "Technology Disruption": [],
      "User-Generated": [],
    };

    filtered.forEach((s: any) => {
      const category = s.category || "User-Generated";
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(s);
    });

    // Remove empty categories
    return Object.entries(grouped).filter(
      ([_, scenarios]) => scenarios.length > 0,
    );
  }, [scenarios]);

  const { data: currentScenario } = useQuery({
    queryKey: ["/api/scenarios", currentScenarioId],
    enabled: !!currentScenarioId,
  });

  const generateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest(
        "POST",
        "/api/scenarios/generate",
        data,
      );
      return response.json();
    },
    onSuccess: (scenario) => {
      queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] });
      setCurrentScenarioId(scenario.id);
      setLoadingProgress(100);

      // Track user-generated scenarios in localStorage
      try {
        const userScenarios = JSON.parse(
          localStorage.getItem("userScenarioIds") || "[]",
        );
        if (!userScenarios.includes(scenario.id)) {
          userScenarios.push(scenario.id);
          localStorage.setItem(
            "userScenarioIds",
            JSON.stringify(userScenarios),
          );
        }
      } catch (error) {
        console.error("Failed to save scenario ID to localStorage:", error);
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/scenarios/${id}`);
      return response.json();
    },
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] });

      // Remove from localStorage if it's a user-generated scenario
      try {
        const userScenarios = JSON.parse(
          localStorage.getItem("userScenarioIds") || "[]",
        );
        const updatedScenarios = userScenarios.filter(
          (id: string) => id !== deletedId,
        );
        localStorage.setItem(
          "userScenarioIds",
          JSON.stringify(updatedScenarios),
        );
      } catch (error) {
        console.error("Failed to remove scenario ID from localStorage:", error);
      }

      // Find the next scenario to select (first one that isn't deleted)
      const remainingScenarios = scenarios.filter(
        (s: any) => s.id !== deletedId,
      );
      if (remainingScenarios.length > 0) {
        setCurrentScenarioId(remainingScenarios[0].id);
      } else {
        setCurrentScenarioId("");
      }
    },
  });

  const generateSubStakeholdersMutation = useMutation({
    mutationFn: async ({
      scenarioId,
      stakeholder,
    }: {
      scenarioId: string;
      stakeholder: string;
    }) => {
      const response = await apiRequest(
        "POST",
        `/api/scenarios/${scenarioId}/substakeholders/${stakeholder}`,
      );
      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate the scenario query to get fresh data with sub-stakeholders
      queryClient.invalidateQueries({
        queryKey: ["/api/scenarios", variables.scenarioId],
      });
      // Switch to the sub-stakeholder view
      setViewMode(variables.stakeholder);
      setLoadingProgress(100);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error.message ||
          "Failed to generate sub-stakeholders. Please try again.",
      });
    },
  });

  const recalculateJustificationsMutation = useMutation({
    mutationFn: async ({
      scenarioId,
      currentPowerLevels,
    }: {
      scenarioId: string;
      currentPowerLevels: PowerLevels;
    }) => {
      const response = await apiRequest(
        "POST",
        `/api/scenarios/${scenarioId}/recalculate-justifications`,
        { currentPowerLevels },
      );
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["/api/scenarios", variables.scenarioId],
      });
      setLoadingProgress(100);
      toast({
        title: "Justifications Updated",
        description:
          "All stakeholder justifications have been regenerated based on current power levels.",
      });
    },
    onError: (error: any) => {
      setLoadingProgress(0);
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error.message ||
          "Failed to recalculate justifications. Please try again.",
      });
    },
  });

  useEffect(() => {
    if (scenarios.length > 0 && !currentScenarioId) {
      setCurrentScenarioId(scenarios[0].id);
    }
  }, [scenarios, currentScenarioId]);

  // Clear adjusted impacts when scenario changes to ensure fresh data
  useEffect(() => {
    if (currentScenarioId) {
      setAdjustedImpacts(null);
      setIsPowerModified(false);
    }
  }, [currentScenarioId]);

  useEffect(() => {
    if (currentScenario) {
      setViewMode("main");

      // Load power relationships if this is a pre-seeded scenario
      const loadPowerRelationships = async () => {
        if ((currentScenario as any).powerScenarioId) {
          try {
            const response = await fetch(
              `/api/power-scenarios/${(currentScenario as any).powerScenarioId}/relationships`,
            );
            if (response.ok) {
              const relationships = await response.json();
              setPowerRelationships(relationships);
            } else {
              console.warn("No power relationships found for this scenario");
              setPowerRelationships(null);
            }
          } catch (error) {
            console.error("Error loading power relationships:", error);
            setPowerRelationships(null);
          }
        } else {
          // User-generated scenario - relationships might be in the scenario data itself
          setPowerRelationships(null); // TODO: Load from scenario.powerRelationships if available
        }
      };

      loadPowerRelationships();

      // Initialize currentPower from scenario defaults - always use main stakeholder defaults when switching scenarios
      const initialPower: Record<string, number | PowerProfile> = {};
      const stakeholders = [
        "patients",
        "providers",
        "payers",
        "government",
        "suppliers",
      ];
      stakeholders.forEach((stakeholder) => {
        const numericPower = currentScenario.defaultPower?.[stakeholder] ||
          mainPowerConstraints[stakeholder]?.default ||
          5;
        // Convert to PowerProfile for consistency
        initialPower[stakeholder] = numericPowerToProfile(numericPower);
      });

      setCurrentPower(initialPower);
      setAdjustedImpacts(null); // Reset adjusted impacts
      setIsPowerModified(false); // Reset power modification flag
    }
  }, [currentScenario]);

  useEffect(() => {
    if (generateMutation.isPending) {
      setLoadingQuote(getRandomQuote());
      setLoadingProgress(0);

      const interval = setInterval(() => {
        setLoadingProgress((prev) =>
          prev >= 90 ? prev : prev + Math.random() * 15,
        );
      }, 1500);

      return () => clearInterval(interval);
    } else {
      setLoadingProgress(0);
    }
  }, [generateMutation.isPending]);

  const handleGenerate = async () => {
    const validationErrors = [];
    if (!formData.description || formData.description.length < 50) {
      validationErrors.push("Description must be at least 50 characters");
    }
    if (formData.description.length > 500) {
      validationErrors.push("Description must be less than 500 characters");
    }
    // Change drivers are now optional - description is the primary input
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors([]);
    generateMutation.mutate(formData);
  };

  const handleDelete = (scenarioId: string) => {
    if (confirm("Delete this scenario?")) {
      deleteMutation.mutate(scenarioId);
    }
  };

  const handleDrillDown = (stakeholder: string) => {
    if (!currentScenario) return;

    // Check if sub-stakeholders already exist for this stakeholder
    const existingSubImpacts =
      currentScenario.subStakeholders?.[stakeholder]?.impacts?.immediate || {};

    if (Object.keys(existingSubImpacts).length > 0) {
      // Sub-stakeholders already exist, just switch view
      setViewMode(stakeholder);
    } else {
      // Need to generate sub-stakeholders - show full-screen loading modal
      setIsGenerating(true);
      setLoadingProgress(10);

      // Random snarky quote for sub-category generation
      const quotes = [
        `Diving deep into ${stakeholder.toLowerCase()} politics...`,
        `Unpacking the ${stakeholder.toLowerCase()} power struggle...`,
        `Consulting Claude about ${stakeholder.toLowerCase()} infighting...`,
        `Revealing the hidden ${stakeholder.toLowerCase()} factions...`,
        `Claude is analyzing the ${stakeholder.toLowerCase()} civil war...`,
        `Breaking down ${stakeholder.toLowerCase()} into bite-sized pieces...`,
        `Finding out who really runs the ${stakeholder.toLowerCase()} show...`,
        `Exposing the ${stakeholder.toLowerCase()} power players...`,
      ];
      setLoadingQuote(quotes[Math.floor(Math.random() * quotes.length)]);

      // Start progress animation
      const progressInterval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 10;
        });
      }, 500);

      // Store interval ID in component scope so we can clear it
      (window as any).drillDownInterval = progressInterval;

      generateSubStakeholdersMutation.mutate(
        {
          scenarioId: currentScenario.id,
          stakeholder,
        },
        {
          onSuccess: () => {
            // Clear interval and loading state on success
            if ((window as any).drillDownInterval) {
              clearInterval((window as any).drillDownInterval);
              delete (window as any).drillDownInterval;
            }
            setIsGenerating(false);
            setLoadingProgress(100);
            setTimeout(() => setLoadingProgress(0), 500);

            // Auto-switch to sub-stakeholder view after successful generation
            setViewMode(stakeholder);
          },
          onError: () => {
            // Clear interval and loading state on error
            if ((window as any).drillDownInterval) {
              clearInterval((window as any).drillDownInterval);
              delete (window as any).drillDownInterval;
            }
            setIsGenerating(false);
            setLoadingProgress(0);
          },
        },
      );
    }
  };

  const handleTimeframeChange = async (newTimeframe: 'immediate' | 'fiveYear' | 'tenYear') => {
    if (!currentScenario) return;
    
    // Create cache key for this scenario + timeframe
    const cacheKey = `${currentScenario.id}_${newTimeframe}`;
    
    // Check if timeframe is already cached
    if (timeframeCache[cacheKey]) {
      // Data is cached, just switch timeframe
      setTimeframe(newTimeframe);
      return;
    }
    
    // Check if the scenario already has this timeframe data loaded
    const existingImpacts = currentScenario.impacts?.[newTimeframe];
    if (existingImpacts && Object.keys(existingImpacts).length > 0) {
      // Data exists in scenario, cache it and switch
      setTimeframeCache(prev => ({
        ...prev,
        [cacheKey]: true
      }));
      setTimeframe(newTimeframe);
      return;
    }
    
    // Need to generate this timeframe - show loading modal
    setIsGenerating(true);
    setLoadingProgress(10);
    
    const timeframeLabels = {
      immediate: 'Now',
      fiveYear: '5-Year',
      tenYear: '10-Year'
    };
    
    const quotes = [
      `Analyzing ${timeframeLabels[newTimeframe]} impacts...`,
      `Consulting Claude about ${timeframeLabels[newTimeframe]} effects...`,
      `Generating ${timeframeLabels[newTimeframe]} projections...`,
      `Computing ${timeframeLabels[newTimeframe]} stakeholder outcomes...`,
      `Predicting ${timeframeLabels[newTimeframe]} winners and losers...`,
    ];
    setLoadingQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    
    // Start progress animation
    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 500);
    
    try {
      // Call the API to generate this timeframe
      const response = await apiRequest('POST', `/api/scenarios/${currentScenario.id}/generate-timeframe/${newTimeframe}`);
      const timeframeData = await response.json();
      
      console.log('Received timeframe data:', JSON.stringify(timeframeData, null, 2));
      
      // Validate the response structure
      if (!timeframeData) {
        throw new Error('No timeframe data received from API');
      }
      
      if (!timeframeData.impacts) {
        console.error('Missing impacts in timeframe data, keys:', Object.keys(timeframeData));
        throw new Error(`Missing impacts in timeframe data. Received keys: ${Object.keys(timeframeData).join(', ')}`);
      }
      
      if (!timeframeData.justifications) {
        console.error('Missing justifications in timeframe data');
        throw new Error('Missing justifications in timeframe data');
      }
      
      // Update the scenario in the query cache by merging the new timeframe data
      const queryKey = ['/api/scenarios', currentScenario.id];
      const currentData = queryClient.getQueryData(queryKey) as any;
      
      if (currentData) {
        // Merge the new timeframe data into the existing scenario
        const updatedScenario = {
          ...currentData,
          impacts: {
            ...currentData.impacts,
            [newTimeframe]: timeframeData.impacts || {}
          },
          justifications: {
            ...currentData.justifications,
            [newTimeframe]: timeframeData.justifications || {}
          },
          subStakeholders: {
            patients: {
              ...currentData.subStakeholders?.patients,
              impacts: {
                ...currentData.subStakeholders?.patients?.impacts,
                [newTimeframe]: timeframeData.subStakeholders?.patients?.impacts || {}
              },
              justifications: {
                ...currentData.subStakeholders?.patients?.justifications,
                [newTimeframe]: timeframeData.subStakeholders?.patients?.justifications || {}
              }
            },
            providers: {
              ...currentData.subStakeholders?.providers,
              impacts: {
                ...currentData.subStakeholders?.providers?.impacts,
                [newTimeframe]: timeframeData.subStakeholders?.providers?.impacts || {}
              },
              justifications: {
                ...currentData.subStakeholders?.providers?.justifications,
                [newTimeframe]: timeframeData.subStakeholders?.providers?.justifications || {}
              }
            },
            payers: {
              ...currentData.subStakeholders?.payers,
              impacts: {
                ...currentData.subStakeholders?.payers?.impacts,
                [newTimeframe]: timeframeData.subStakeholders?.payers?.impacts || {}
              },
              justifications: {
                ...currentData.subStakeholders?.payers?.justifications,
                [newTimeframe]: timeframeData.subStakeholders?.payers?.justifications || {}
              }
            },
            government: {
              ...currentData.subStakeholders?.government,
              impacts: {
                ...currentData.subStakeholders?.government?.impacts,
                [newTimeframe]: timeframeData.subStakeholders?.government?.impacts || {}
              },
              justifications: {
                ...currentData.subStakeholders?.government?.justifications,
                [newTimeframe]: timeframeData.subStakeholders?.government?.justifications || {}
              }
            },
            suppliers: {
              ...currentData.subStakeholders?.suppliers,
              impacts: {
                ...currentData.subStakeholders?.suppliers?.impacts,
                [newTimeframe]: timeframeData.subStakeholders?.suppliers?.impacts || {}
              },
              justifications: {
                ...currentData.subStakeholders?.suppliers?.justifications,
                [newTimeframe]: timeframeData.subStakeholders?.suppliers?.justifications || {}
              }
            }
          }
        };
        
        console.log('Updated scenario with new timeframe:', updatedScenario);
        
        // Update the query cache with the merged scenario
        queryClient.setQueryData(queryKey, updatedScenario);
      }
      
      // Mark this timeframe as cached
      setTimeframeCache(prev => ({
        ...prev,
        [cacheKey]: true
      }));
      
      // Progress to completion
      clearInterval(progressInterval);
      setLoadingProgress(100);
      setTimeout(() => {
        setIsGenerating(false);
        setLoadingProgress(0);
        setTimeframe(newTimeframe);
      }, 500);
      
    } catch (error) {
      clearInterval(progressInterval);
      setIsGenerating(false);
      setLoadingProgress(0);
      
      toast({
        title: "Error loading timeframe",
        description: error instanceof Error ? error.message : "Failed to load timeframe data",
        variant: "destructive",
      });
    }
  };

  const adjustPower = (
    stakeholder: string,
    delta: number,
    event?: React.MouseEvent,
  ) => {
    if (!currentScenario) return;

    // Determine the new power level first to get the correct state label
    const currentValue = currentPower[stakeholder] || 5;
    let newValue = currentValue;

    if (
      viewMode === "main" &&
      ["patients", "providers", "payers", "government", "suppliers"].includes(
        stakeholder,
      )
    ) {
      newValue =
        delta > 0
          ? cycleToNextPowerState(stakeholder as StakeholderId, currentValue)
          : cycleToPreviousPowerState(
              stakeholder as StakeholderId,
              currentValue,
            );
    }

    // Show tooltip with state label near click position
    if (event && newValue !== currentValue) {
      const steps = POWER_STEPS[stakeholder as StakeholderId] || [1, 5, 10];
      const stateIndex = steps.indexOf(newValue);
      const stateLabels = ["Low power", "Medium power", "High power"];
      const stateLabel = stateLabels[stateIndex] || "Power adjusted";

      setPowerChangeTooltip({
        x: event.clientX,
        y: event.clientY,
        change: stateLabel,
        visible: true,
      });

      // Fade out after 500ms
      setTimeout(() => {
        setPowerChangeTooltip((prev) =>
          prev ? { ...prev, visible: false } : null,
        );
        // Remove completely after animation
        setTimeout(() => setPowerChangeTooltip(null), 500);
      }, 500);
    }

    // For main stakeholders, use 3-state cycling with zero-sum rebalancing
    if (
      viewMode === "main" &&
      ["patients", "providers", "payers", "government", "suppliers"].includes(
        stakeholder,
      )
    ) {
      // Extract numeric value from PowerProfile or use as number
      const currentPowerValue = currentPower[stakeholder];
      const currentValue = typeof currentPowerValue === 'number' 
        ? currentPowerValue 
        : currentPowerValue?.policyPower || 5;
      const newValue =
        delta > 0
          ? cycleToNextPowerState(stakeholder as StakeholderId, currentValue)
          : cycleToPreviousPowerState(
              stakeholder as StakeholderId,
              currentValue,
            );

      if (newValue === currentValue) return; // Already at max/min

      // Apply zero-sum rebalancing if we have power relationships
      if (powerRelationships) {
        try {
          // Extract numeric values from PowerProfile objects for rebalancing
          const extractNumericPower = (value: number | PowerProfile | undefined, defaultVal: number): number => {
            if (!value) return defaultVal;
            return typeof value === 'number' ? value : value.policyPower;
          };
          
          const currentPowerLevels: PowerLevels = {
            patients: extractNumericPower(
              currentPower.patients,
              (currentScenario as any).defaultPower?.patients || 3
            ),
            providers: extractNumericPower(
              currentPower.providers,
              (currentScenario as any).defaultPower?.providers || 7
            ),
            payers: extractNumericPower(
              currentPower.payers,
              (currentScenario as any).defaultPower?.payers || 8
            ),
            government: extractNumericPower(
              currentPower.government,
              (currentScenario as any).defaultPower?.government || 9
            ),
            suppliers: extractNumericPower(
              currentPower.suppliers,
              (currentScenario as any).defaultPower?.suppliers || 7
            ),
          };

          const { newPowerLevels, affected } = applyPowerRebalancing(
            stakeholder as StakeholderId,
            newValue,
            currentPowerLevels,
            powerRelationships,
          );

          // Convert numeric power levels to PowerProfile objects
          const powerProfileLevels: Record<string, PowerProfile> = {};
          Object.keys(newPowerLevels).forEach((key) => {
            powerProfileLevels[key] = numericPowerToProfile(newPowerLevels[key as StakeholderId]);
          });

          // Update all affected power levels
          setCurrentPower(powerProfileLevels);

          // Recalculate impacts for all affected stakeholders
          const allAffected = [stakeholder, ...affected];
          for (const affectedStakeholder of allAffected) {
            recalculateImpacts(
              affectedStakeholder,
              newPowerLevels[affectedStakeholder as StakeholderId],
            );
          }

          // Add visual pulse/highlight for affected stakeholders (excluding the one manually adjusted)
          if (affected.length > 0) {
            setAffectedStakeholders(new Set(affected));
            setTimeout(() => setAffectedStakeholders(new Set()), 1500); // Clear after animation
          }
        } catch (error) {
          console.error(
            "Power rebalancing error, falling back to simple scaling:",
            error,
          );
          toast({
            variant: "destructive",
            title: "Power Adjustment Error",
            description:
              "Falling back to simple power adjustment. Some stakeholders may not be rebalanced.",
          });
          // Fallback to simple power adjustment
          setCurrentPower((prev) => ({
            ...prev,
            [stakeholder]: numericPowerToProfile(newValue),
          }));
          recalculateImpacts(stakeholder, newValue);
        }
      } else {
        // Fallback to simple power adjustment without rebalancing
        setCurrentPower((prev) => ({
          ...prev,
          [stakeholder]: numericPowerToProfile(newValue),
        }));
        recalculateImpacts(stakeholder, newValue);
      }
      setIsPowerModified(true); // Mark power as modified
    } else {
      // For sub-stakeholders, use continuous adjustment (old behavior)
      const constraints =
        viewMode === "main"
          ? mainPowerConstraints[stakeholder]
          : (subPowerConstraints as any)[stakeholder];

      if (!constraints) return;

      // Extract numeric value from PowerProfile or use as number
      const currentPowerValue = currentPower[stakeholder];
      const currentValue = typeof currentPowerValue === 'number' 
        ? currentPowerValue 
        : currentPowerValue?.policyPower || constraints.default;
      const newValue = Math.max(
        constraints.min,
        Math.min(constraints.max, currentValue + delta),
      );

      if (newValue === currentValue) return;

      setCurrentPower((prev) => ({
        ...prev,
        [stakeholder]: numericPowerToProfile(newValue),
      }));

      recalculateImpacts(stakeholder, newValue);
      setIsPowerModified(true); // Mark power as modified
    }
  };

  const toggleCardExpansion = (stakeholderId: string) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stakeholderId)) {
        newSet.delete(stakeholderId);
      } else {
        newSet.add(stakeholderId);
      }
      return newSet;
    });
  };

  const recalculateImpacts = (stakeholder: string, newPower: number) => {
    if (!currentScenario) return;

    const timeframes = ["immediate", "fiveYear", "tenYear"] as const;
    // Clone the FULL scenario, not just impacts
    const newAdjustedScenario = adjustedImpacts
      ? JSON.parse(JSON.stringify(adjustedImpacts))
      : JSON.parse(JSON.stringify(currentScenario));

    const newAdjustedImpacts = newAdjustedScenario.impacts;

    // Only apply trade-off matrix for main stakeholder view
    if (viewMode === "main") {
      const allStakeholders = [
        "patients",
        "providers",
        "payers",
        "government",
        "suppliers",
      ];

      // Calculate power delta from ORIGINAL/default power (not previous adjustment)
      // This ensures trade-off effects are cumulative from baseline, not incremental
      const originalPower =
        currentScenario.defaultPower?.[stakeholder] ||
        mainPowerConstraints[stakeholder]?.default ||
        5;
      const powerDelta = newPower - originalPower;

      timeframes.forEach((timeframe) => {
        // 1. Update the adjusted stakeholder's own impact
        let theoreticalScore =
          currentScenario.theoreticalImpacts?.[timeframe]?.[stakeholder] ||
          currentScenario.impacts?.[timeframe]?.[stakeholder]?.score ||
          0;

        let actualScore: number;
        if (theoreticalScore > 0) {
          actualScore = Math.round(theoreticalScore * (newPower / 10));
        } else {
          actualScore = Math.round(theoreticalScore * (1 - newPower / 10));
        }

        if (!newAdjustedImpacts[timeframe]) newAdjustedImpacts[timeframe] = {};

        // Store the stakeholder's direct power benefit before applying trade-offs
        const directBenefitScore = Math.max(-10, Math.min(10, actualScore));

        newAdjustedImpacts[timeframe][stakeholder] = {
          score: directBenefitScore,
          power: newPower,
        };

        // 2. Apply cross-stakeholder trade-off effects (seesaw dynamics)
        if (currentScenario.tradeOffMatrix && powerDelta !== 0) {
          const tradeOffs = currentScenario.tradeOffMatrix[stakeholder];

          if (tradeOffs) {
            allStakeholders.forEach((otherStakeholder) => {
              if (otherStakeholder === stakeholder) return; // Skip self

              const coefficient = tradeOffs[otherStakeholder] || 0;
              if (coefficient === 0) return; // No trade-off relationship

              // Get the other stakeholder's ORIGINAL impact (before any adjustments)
              const originalImpact =
                currentScenario.impacts?.[timeframe]?.[otherStakeholder];
              if (!originalImpact) return;

              // Get their theoretical impact
              const otherTheoretical =
                currentScenario.theoreticalImpacts?.[timeframe]?.[
                  otherStakeholder
                ] ||
                originalImpact.score ||
                0;

              // Calculate their own power-adjusted impact first
              const otherPower = originalImpact.power;
              let otherBaseScore: number;
              if (otherTheoretical > 0) {
                otherBaseScore = Math.round(
                  otherTheoretical * (otherPower / 10),
                );
              } else {
                otherBaseScore = Math.round(
                  otherTheoretical * (1 - otherPower / 10),
                );
              }

              // Calculate trade-off effect: coefficient * (powerDelta / 10) * theoretical magnitude
              // This makes the effect proportional to: how much power changed, the strength of the relationship, and the base impact magnitude
              // Reduced by 50% to prevent trade-offs from overwhelming direct power benefits
              const rawTradeOffEffect =
                coefficient * (powerDelta / 10) * Math.abs(otherTheoretical);
              const tradeOffEffect = Math.round(rawTradeOffEffect * 0.5);

              // Apply the trade-off to their base score (not their already-adjusted score)
              const newScore = otherBaseScore + tradeOffEffect;

              newAdjustedImpacts[timeframe][otherStakeholder] = {
                score: Math.max(-10, Math.min(10, newScore)), // Clamp to valid range
                power: otherPower,
              };
            });
          }
        }
      });
    } else {
      // Sub-stakeholder logic (no trade-off matrix for now)
      timeframes.forEach((timeframe) => {
        const subData = currentScenario.subStakeholders?.[viewMode];
        const theoreticalScore =
          subData?.theoreticalImpacts?.[timeframe]?.[stakeholder] ||
          subData?.impacts?.[timeframe]?.[stakeholder]?.score ||
          0;

        let actualScore: number;
        if (theoreticalScore > 0) {
          actualScore = Math.round(theoreticalScore * (newPower / 10));
        } else {
          actualScore = Math.round(theoreticalScore * (1 - newPower / 10));
        }

        if (!newAdjustedScenario.subStakeholders) {
          newAdjustedScenario.subStakeholders = JSON.parse(
            JSON.stringify(currentScenario.subStakeholders || {}),
          );
        }
        if (!newAdjustedScenario.subStakeholders[viewMode]) {
          newAdjustedScenario.subStakeholders[viewMode] = { impacts: {} };
        }
        if (!newAdjustedScenario.subStakeholders[viewMode].impacts[timeframe]) {
          newAdjustedScenario.subStakeholders[viewMode].impacts[timeframe] = {};
        }
        newAdjustedScenario.subStakeholders[viewMode].impacts[timeframe][
          stakeholder
        ] = {
          score: Math.max(-10, Math.min(10, actualScore)), // Clamp to valid range
          power: newPower,
        };
      });
    }

    setAdjustedImpacts(newAdjustedScenario);
  };

  const handleRecalculateJustifications = () => {
    if (!currentScenario || !currentScenarioId) return;

    // Get current power levels
    const currentPowerLevels: PowerLevels = {
      patients:
        currentPower.patients ||
        (currentScenario as any).defaultPower?.patients ||
        3,
      providers:
        currentPower.providers ||
        (currentScenario as any).defaultPower?.providers ||
        7,
      payers:
        currentPower.payers ||
        (currentScenario as any).defaultPower?.payers ||
        8,
      government:
        currentPower.government ||
        (currentScenario as any).defaultPower?.government ||
        9,
      suppliers:
        currentPower.suppliers ||
        (currentScenario as any).defaultPower?.suppliers ||
        7,
    };

    // Show loading modal with snarky quotes
    setIsGenerating(true);
    setLoadingProgress(10);

    // Start progress animation
    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 500);

    // Random snarky quote
    const quotes = [
      "Consulting the oracle of stakeholder dynamics...",
      "Recalibrating the seesaw with your new power settings...",
      "Teaching Claude about your power-hungry adjustments...",
      "Rewriting history with your alternate power universe...",
      "Asking Claude to justify your questionable power moves...",
      "Summoning fresh justifications from the AI realm...",
      "Calculating who wins and loses with your new power balance...",
      "Claude is reconsidering everything you just changed...",
    ];
    setLoadingQuote(quotes[Math.floor(Math.random() * quotes.length)]);

    recalculateJustificationsMutation.mutate(
      { scenarioId: currentScenarioId, currentPowerLevels },
      {
        onSuccess: () => {
          setIsPowerModified(false); // Reset flag after successful recalculation
        },
        onSettled: () => {
          clearInterval(progressInterval);
          setIsGenerating(false);
          setLoadingProgress(0);
        },
      },
    );
  };

  const resetPower = () => {
    if (!currentScenario) return;

    const initialPower: Record<string, number | PowerProfile> = {};

    if (viewMode === "main") {
      const stakeholders = [
        "patients",
        "providers",
        "payers",
        "government",
        "suppliers",
      ];
      stakeholders.forEach((stakeholder) => {
        const numericPower = currentScenario.defaultPower?.[stakeholder] ||
          mainPowerConstraints[stakeholder]?.default ||
          5;
        // Convert to PowerProfile for consistency
        initialPower[stakeholder] = numericPowerToProfile(numericPower);
      });
    } else {
      const config = SUB_STAKEHOLDER_CONFIG[viewMode];
      if (config) {
        config.keys.forEach((key) => {
          const numericPower = currentScenario.subStakeholders?.[viewMode]?.defaultPower?.[key] ||
            (subPowerConstraints as any)[key]?.default ||
            5;
          // Convert to PowerProfile for consistency
          initialPower[key] = numericPowerToProfile(numericPower);
        });
      }
    }

    setCurrentPower(initialPower);
    setAdjustedImpacts(null); // Clear adjustments
    setIsPowerModified(false); // Reset power modification flag
  };

  const chartData = useMemo(() => {
    if (!currentScenario) return [];
    return formatChartData(
      adjustedImpacts || currentScenario,
      timeframe,
      viewMode,
    );
  }, [currentScenario, adjustedImpacts, timeframe, viewMode]);

  // Generate a unique key based on scores to force re-render
  const visualizationKey = useMemo(() => {
    return chartData
      .map((d) => `${d.stakeholder}:${d.score}:${d.power}`)
      .join("|");
  }, [chartData]);

  const exampleScenarios = [
    "Standardized AI-powered prior authorization for all procedures",
    "Medicare negotiates prices for top 25 prescription medications",
    "Nurse practitioners granted full practice authority in all states",
    "Federal ban on hospital mergers in markets with fewer than 3 health systems",
  ];

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-2 md:px-4 md:py-2">
        <div className="mb-1 md:mb-2">
          <h1 className="text-xl md:text-2xl font-bold mb-0.5 text-foreground">
            Healthcare Five-Way Seesaw
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground">
            Weighing the trade-offs on the seesaw
          </p>
        </div>

        <div className="flex flex-col gap-1 md:gap-2">
          {/* Generate New Analysis - Updated Layout */}
          <div className="bg-card border border-card-border rounded-lg p-2 md:p-2">
            <div className="flex flex-col gap-1.5">
              {/* Always visible: Description */}
              <div>
                <label className="block text-[11px] md:text-xs font-medium mb-0.5 md:mb-1 text-card-foreground">
                  Describe a healthcare scenario change (50-500 characters)
                </label>
                <div>
                  <div className="flex gap-1.5 items-start">
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      onFocus={() => setShowAdvancedFields(true)}
                      placeholder="Describe the policy change, technology innovation, or market shift..."
                      className="px-1.5 md:px-2 py-1 md:py-1.5 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-xs w-[60%] md:w-[80%]"
                      disabled={generateMutation.isPending}
                      data-testid="textarea-description"
                    />
                    <button
                      onClick={handleGenerate}
                      disabled={generateMutation.isPending}
                      className="bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white border border-purple-700 px-1.5 md:px-2 py-1 md:py-1.5 rounded-md text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 whitespace-nowrap w-[40%] md:w-[15%]"
                      data-testid="button-generate"
                    >
                      {generateMutation.isPending ? (
                        <>
                          <Loader2 className="w-3 h-3 md:w-3.5 md:h-3.5 animate-spin" />
                          <span className="text-[11px] md:text-xs">
                            {Math.round(loadingProgress)}%
                          </span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 md:w-3.5 md:h-3.5" />
                          <span className="text-[11px] md:text-xs">
                            Generate
                          </span>
                        </>
                      )}
                    </button>
                    {showAdvancedFields && (
                      <button
                        onClick={() => setShowAdvancedFields(false)}
                        className="p-1 md:p-1.5 hover-elevate active-elevate-2 rounded-md text-muted-foreground hover:text-foreground transition-colors"
                        title="Collapse form"
                        data-testid="button-collapse-form"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between w-[60%] md:w-[80%] mt-1">
                    <p
                      className="text-xs text-muted-foreground"
                      data-testid="text-char-count"
                    >
                      {formData.description.length}/500
                    </p>
                    <button
                      onClick={() => setShowExamples(!showExamples)}
                      className="text-xs text-primary hover:underline"
                      data-testid="button-toggle-examples"
                    >
                      {showExamples ? "Hide" : "Show"} examples
                    </button>
                  </div>
                  {showExamples && (
                    <div className="mt-2 p-3 bg-muted rounded-md text-xs w-[60%] md:w-[80%]">
                      <div className="font-medium mb-1 text-muted-foreground">
                        Example scenarios:
                      </div>
                      {exampleScenarios.map((ex, i) => (
                        <div key={i} className="mb-1 text-muted-foreground">
                          • {ex}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Show after focus on description */}
              {showAdvancedFields && (
                <>
                  <div>
                    <label className="block text-[11px] md:text-xs font-medium mb-0.5 md:mb-1 text-foreground md:text-card-foreground">
                      Change Drivers
                    </label>
                    <div className="flex gap-1 md:gap-1.5 overflow-x-auto md:flex-wrap pb-2 md:pb-0">
                      {[
                        "Policy-driven",
                        "Market-driven",
                        "Technology disruption",
                      ].map((driver) => (
                        <button
                          key={driver}
                          onClick={() => {
                            if (formData.changeDrivers.includes(driver)) {
                              setFormData({
                                ...formData,
                                changeDrivers: formData.changeDrivers.filter(
                                  (d) => d !== driver,
                                ),
                              });
                            } else {
                              setFormData({
                                ...formData,
                                changeDrivers: [
                                  ...formData.changeDrivers,
                                  driver,
                                ],
                              });
                            }
                          }}
                          disabled={generateMutation.isPending}
                          className={`px-1.5 md:px-2 py-1 md:py-1.5 rounded-md text-[11px] md:text-xs font-medium transition-colors whitespace-nowrap ${
                            formData.changeDrivers.includes(driver)
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground hover-elevate active-elevate-2"
                          }`}
                          data-testid={`button-driver-${driver.toLowerCase().replace(/ /g, "-")}`}
                        >
                          {driver}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(errors.length > 0 || generateMutation.error) && (
                    <div
                      className="p-3 bg-destructive/10 border border-destructive/20 rounded-md flex items-start gap-2"
                      data-testid="error-container"
                    >
                      <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                      <div>
                        {errors.map((err, i) => (
                          <p
                            key={i}
                            className="text-sm text-destructive"
                            data-testid={`error-message-${i}`}
                          >
                            {err}
                          </p>
                        ))}
                        {generateMutation.error && (
                          <p className="text-sm text-destructive">
                            {(generateMutation.error as Error).message}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Saved Scenarios and Time Horizon */}
          {scenarios.length > 0 && (
            <div className="bg-card border border-card-border rounded-lg p-2 md:p-2">
              <div className="flex flex-col md:flex-row gap-2 md:gap-4">
                <div className="md:flex-1">
                  <label className="block text-[11px] md:text-xs font-medium mb-0.5 md:mb-1 text-card-foreground">
                    Saved Scenarios
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={currentScenarioId}
                      onChange={(e) => setCurrentScenarioId(e.target.value)}
                      className="flex-1 px-1.5 md:px-2 py-1 md:py-1.5 text-xs bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring truncate"
                      data-testid="select-scenario"
                    >
                      {filteredAndGroupedScenarios.map(
                        ([category, categoryScenarios]) => (
                          <optgroup key={category} label={category}>
                            {categoryScenarios.map((s: any) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </optgroup>
                        ),
                      )}
                    </select>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(`Delete "${currentScenario?.name}"?`)
                        ) {
                          deleteMutation.mutate(currentScenarioId);
                        }
                      }}
                      disabled={
                        !currentScenario ||
                        deleteMutation.isPending ||
                        scenarios.length <= 1
                      }
                      className="flex-shrink-0 p-1 md:p-1.5 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20 active:bg-destructive/30 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Delete scenario"
                      data-testid="button-delete-scenario"
                    >
                      <Trash2 className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    </button>
                  </div>
                </div>

                {currentScenario && (
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] md:text-xs font-medium mb-0.5 md:mb-1 text-card-foreground">
                      Time Horizon
                    </label>
                    <div className="flex gap-0.5 md:gap-1 flex-wrap">
                      {[
                        { value: "immediate", label: "Now" },
                        { value: "fiveYear", label: "5Y" },
                        { value: "tenYear", label: "10Y" },
                      ].map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => handleTimeframeChange(value as any)}
                          className={`py-1 md:py-1.5 px-1.5 md:px-2 rounded-md text-[11px] md:text-xs font-medium transition-colors whitespace-nowrap ${
                            timeframe === value
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground hover-elevate active-elevate-2"
                          }`}
                          data-testid={`button-timeframe-${value}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Chart section - Always visible */}
          <div className="md:p-2">
            {currentScenario ? (
              <>
                <div className="mb-0.5">
                  <div className="flex items-start justify-between gap-2 mb-0.5 md:mb-1">
                    <h2
                      className="text-lg md:text-xl font-semibold text-foreground md:text-card-foreground"
                      data-testid="scenario-name"
                    >
                      {currentScenario.name}
                    </h2>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <ImpactScoreLegend />
                      {currentScenario.confidenceLevel && (
                        <div className="inline-block px-1.5 md:px-2 py-0.5 bg-muted rounded text-xs">
                          <span className="font-medium">
                            <span className="md:hidden">Conf:</span>
                            <span className="hidden md:inline">
                              Confidence:
                            </span>
                          </span>{" "}
                          {currentScenario.confidenceLevel}
                        </div>
                      )}
                      <Dialog>
                        <DialogTrigger asChild>
                          <button
                            className="flex items-center gap-1 px-1.5 md:px-2 py-0.5 bg-muted/80 hover-elevate active-elevate-2 rounded text-xs border border-border"
                            data-testid="button-legend"
                          >
                            <Info className="w-3 h-3" />
                            <span className="hidden md:inline">Legend</span>
                          </button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md md:max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Visualization Legend</DialogTitle>
                            <DialogDescription>
                              Understanding the Healthcare Five-Way Seesaw
                              visualization
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            {/* Dot Size */}
                            <div className="flex items-start gap-3">
                              <div className="text-muted-foreground flex-shrink-0">
                                <svg
                                  width="40"
                                  height="40"
                                  className="opacity-60"
                                >
                                  <circle
                                    cx="20"
                                    cy="20"
                                    r="6"
                                    fill="currentColor"
                                  />
                                  <circle
                                    cx="20"
                                    cy="20"
                                    r="15"
                                    fill="currentColor"
                                    opacity="0.4"
                                  />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <h4 className="font-semibold text-sm mb-1">
                                  Dot Size = Stakeholder Power
                                </h4>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  Larger dots represent stakeholders with high
                                  political power who can resist policy changes
                                  or capture benefits through lobbying (e.g.,
                                  Hospital systems with power 9-10). Smaller
                                  dots represent stakeholders with weak advocacy
                                  who cannot protect their interests (e.g.,
                                  Individual patients with power 1-2).
                                </p>
                              </div>
                            </div>

                            {/* Color Gradient */}
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0">
                                <div
                                  className="w-10 h-10 rounded"
                                  style={{
                                    background:
                                      "linear-gradient(to right, #DC2626, #6B7280, #047857)",
                                  }}
                                />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-semibold text-sm mb-1">
                                  Color = Impact Direction
                                </h4>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  <span
                                    className="font-medium"
                                    style={{ color: "#DC2626" }}
                                  >
                                    Red
                                  </span>{" "}
                                  indicates negative impact (harm),{" "}
                                  <span
                                    className="font-medium"
                                    style={{ color: "#6B7280" }}
                                  >
                                    gray
                                  </span>{" "}
                                  indicates neutral/minimal impact, and{" "}
                                  <span
                                    className="font-medium"
                                    style={{ color: "#047857" }}
                                  >
                                    green
                                  </span>{" "}
                                  indicates positive impact (benefit).
                                </p>
                              </div>
                            </div>

                            {/* Spoke Length */}
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0">
                                <svg width="40" height="40" viewBox="0 0 40 40">
                                  <line
                                    x1="20"
                                    y1="20"
                                    x2="35"
                                    y2="20"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="text-muted-foreground"
                                  />
                                  <circle
                                    cx="37"
                                    cy="20"
                                    r="3"
                                    fill="currentColor"
                                    className="text-muted-foreground"
                                  />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <h4 className="font-semibold text-sm mb-1">
                                  Spoke Length = Impact Magnitude
                                </h4>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                  Longer spokes represent larger impacts
                                  (positive or negative). The length shows how
                                  much a policy change affects each stakeholder
                                  group, regardless of direction.
                                </p>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                  <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-md border border-blue-200 dark:border-blue-900/50">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-xs md:text-sm font-semibold text-blue-700 dark:text-blue-400">
                        Description
                      </h3>
                      {currentScenario.insights &&
                        currentScenario.insights.length > 0 && (
                          <button
                            onClick={() => setShowKeyInsights(!showKeyInsights)}
                            className="text-[10px] md:text-xs px-2 py-0.5 bg-blue-200 dark:bg-blue-900/50 hover:bg-blue-300 dark:hover:bg-blue-800/50 rounded text-blue-800 dark:text-blue-300 font-medium transition-colors"
                            data-testid="button-condense"
                          >
                            {showKeyInsights ? "Condense" : "Expand"}
                          </button>
                        )}
                    </div>
                    <p
                      className="text-sm text-foreground leading-snug"
                      data-testid="scenario-description"
                    >
                      {currentScenario.description}
                    </p>

                    {/* Key Insights - consolidated within same card */}
                    {showKeyInsights &&
                      currentScenario.insights &&
                      currentScenario.insights.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-blue-200 dark:border-blue-900/50">
                          <div className="space-y-1">
                            {currentScenario.insights.map(
                              (insight: any, i: number) => {
                                // Map insight types to emoji icons and labels
                                const getInsightEmoji = (type: string) => {
                                  const emojiMap: Record<string, string> = {
                                    power_dynamic: "⚡",
                                    pattern: "📊",
                                    second_order: "🔄",
                                    variance: "⚠️",
                                    quality: "ℹ️",
                                    winner_loser: "🎯",
                                    tradeoff: "⚖️",
                                    surprise: "💡",
                                    surprising_winner: "🎯",
                                    time_dependent: "⏱️",
                                    time_shift: "⏱️",
                                    counter_intuitive: "🤔",
                                  };
                                  return emojiMap[type] || "💡";
                                };

                                const getInsightLabel = (type: string) => {
                                  const labelMap: Record<string, string> = {
                                    power_dynamic: "Power Dynamic",
                                    pattern: "Pattern",
                                    second_order: "Second-Order Effect",
                                    variance: "Variance",
                                    quality: "Quality",
                                    winner_loser: "Winner/Loser",
                                    tradeoff: "Trade-off",
                                    surprise: "Surprise",
                                    surprising_winner: "Surprising Winner",
                                    time_dependent: "Time-Dependent",
                                    time_shift: "Time Shift",
                                    counter_intuitive: "Counter-Intuitive",
                                  };
                                  return (
                                    labelMap[type] ||
                                    type
                                      .replace("_", " ")
                                      .replace(/\b\w/g, (l) => l.toUpperCase())
                                  );
                                };

                                return (
                                  <div
                                    key={i}
                                    className="flex items-start gap-1.5"
                                    data-testid={`insight-${i}`}
                                  >
                                    <span className="text-base md:text-lg flex-shrink-0">
                                      {getInsightEmoji(insight.type)}
                                    </span>
                                    <div className="flex-1">
                                      <div className="flex items-center gap-1 mb-0.5">
                                        <span className="text-[9px] md:text-[10px] font-semibold uppercase text-blue-700 dark:text-blue-400">
                                          {getInsightLabel(insight.type)}
                                        </span>
                                      </div>
                                      <p className="text-[11px] md:text-xs text-foreground leading-tight">
                                        {stripPowerReferences(
                                          insight.description,
                                        )}
                                      </p>
                                    </div>
                                  </div>
                                );
                              },
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>

                {viewMode !== "main" && (
                  <button
                    onClick={() => setViewMode("main")}
                    className="mb-3 px-4 py-2 bg-primary text-primary-foreground rounded-md flex items-center gap-2 hover-elevate active-elevate-2"
                    data-testid="button-back-to-main"
                  >
                    <Home className="w-4 h-4" /> Back to Main View
                  </button>
                )}

                {/* Starburst chart with absolute positioned cards */}
                <div className="relative max-w-6xl mx-auto min-h-[420px] md:min-h-[280px] pb-4 border-2">
                  {/* SVG Chart - centered, moved up 100px on mobile */}
                  <div
                    className="flex justify-center overflow-visible -mt-[100px] md:mt-0"
                    data-testid="starburst-chart"
                  >
                    <svg
                      className="overflow-visible w-[468px] h-[685px] md:w-[720px] md:h-[580px]"
                      viewBox="0 0 900 800"
                      data-testid="starburst-svg"
                    >
                      {/* Define drop shadow filter for icons */}
                      <defs>
                        <filter
                          id="iconShadow"
                          x="-50%"
                          y="-50%"
                          width="200%"
                          height="200%"
                        >
                          <feDropShadow
                            dx="0"
                            dy="2"
                            stdDeviation="3"
                            floodOpacity="0.3"
                          />
                        </filter>
                        <filter
                          id="spokeShadow"
                          x="-100%"
                          y="-100%"
                          width="300%"
                          height="300%"
                        >
                          <feDropShadow
                            dx="0"
                            dy="1"
                            stdDeviation="1.5"
                            floodOpacity="0.15"
                          />
                        </filter>
                      </defs>
                      {chartData.map((item: any, index: number) => {
                        // Patients at bottom (index 0, angle +90°) - rotated 180° from default
                        const angle =
                          (Math.PI * 2 * index) / chartData.length +
                          Math.PI / 2;
                        const centerX = 450;
                        const centerY = 300;

                        // Calculate line length: -10 (big loss) = shortest, 0 (neutral) = medium, +10 (big win) = longest
                        const maxRadius = 260;
                        const minRadius = 60; // Much closer to center for -10
                        const neutralRadius = 150; // Neutral at ~42% of range

                        // Clamp score to valid range and ensure integer
                        const clampedScore = Math.max(
                          -10,
                          Math.min(10, Math.round(item.score)),
                        );
                        
                        // Map score to spoke length
                        // -10 to 0: interpolate from minRadius to neutralRadius
                        // 0 to +10: interpolate from neutralRadius to maxRadius
                        let lineLength;
                        if (clampedScore <= 0) {
                          // Negative scores: -10 = minRadius, 0 = neutralRadius
                          const ratio = (clampedScore + 10) / 10; // 0 to 1
                          lineLength = minRadius + ratio * (neutralRadius - minRadius);
                        } else {
                          // Positive scores: 0 = neutralRadius, +10 = maxRadius
                          const ratio = clampedScore / 10; // 0 to 1
                          lineLength = neutralRadius + ratio * (maxRadius - neutralRadius);
                        }

                        // Circle radius based on stakeholder power (1-10)
                        const powerScore = Math.round(item.power || 5); // Ensure integer, default to medium power if missing
                        const baseDotSize = getDotSize(powerScore);
                        const circleRadius = baseDotSize;

                        const endX = centerX + lineLength * Math.cos(angle);
                        const endY = centerY + lineLength * Math.sin(angle);

                        // Calculate label position (relative to actual endpoint + circle radius)
                        const labelOffset = circleRadius + 15; // Distance from endpoint to label
                        const labelX =
                          centerX +
                          (lineLength + labelOffset) * Math.cos(angle);
                        const labelY =
                          centerY +
                          (lineLength + labelOffset) * Math.sin(angle);

                        const color = getScoreGradientColor(item.score);

                        // Icon mapping for sub-stakeholders in SVG
                        const getSvgIcon = (stakeholder: string) => {
                          if (viewMode === "main") {
                            return stakeholder === "Patients"
                              ? Users
                              : stakeholder === "Providers"
                                ? Building2
                                : stakeholder === "Payers"
                                  ? CreditCard
                                  : stakeholder === "Government"
                                    ? Landmark
                                    : Package;
                          }

                          const iconMap: Record<string, any> = {
                            Commercial: Briefcase,
                            Medicare: Heart,
                            Medicaid: UserCheck,
                            Uninsured: UserX,
                            Advocacy: Megaphone,
                            Hospitals: Hospital,
                            Physicians: Stethoscope,
                            Behavioral: Brain,
                            "Post-Acute": Bed,
                            Ambulatory: Activity,
                            Insurers: Shield,
                            Employers: Building,
                            PBMs: Pill,
                            "Gov Programs": BadgeDollarSign,
                            Brokers: Handshake,
                            "Program Admin": FileText,
                            Regulatory: Scale,
                            "Public Health": HeartPulse,
                            Policy: BookOpen,
                            "State/Local": MapPin,
                            Pharma: Tablets,
                            Devices: Syringe,
                            "Health IT": Laptop,
                            Digital: Smartphone,
                            Services: Wrench,
                          };
                          return iconMap[stakeholder] || Package;
                        };

                        const IconComponent = getSvgIcon(item.stakeholder);

                        // Icon size is proportional to circle radius
                        const iconSize = circleRadius * 1.2;
                        // Always show icon since we have baseline positioning
                        const showIcon = true;
                        
                        // Get stakeholder ID from name
                        const getStakeholderIdFromName = (name: string, currentViewMode: string): string => {
                          if (currentViewMode === "main") {
                            return name.toLowerCase();
                          }
                          // For sub-stakeholders, map the display name to the key
                          const nameToKeyMap: Record<string, string> = {
                            "Medicare": "medicare",
                            "Medicaid": "medicaid",
                            "Uninsured": "uninsured",
                            "Commercial": "private-insured",
                            "Advocacy": "advocacy",
                            "Hospitals": "hospital-systems",
                            "Physicians": "independent-physicians",
                            "Behavioral": "behavioral",
                            "Post-Acute": "post-acute",
                            "Ambulatory": "ambulatory",
                            "Insurers": "insurers",
                            "Employers": "employers",
                            "PBMs": "pbms",
                            "Gov Programs": "gov-programs",
                            "Brokers": "brokers",
                            "Program Admin": "program-admin",
                            "Regulatory": "regulatory",
                            "Public Health": "public-health",
                            "Policy": "policy",
                            "State/Local": "state-local",
                            "Pharma": "pharma",
                            "Devices": "devices",
                            "Health IT": "health-it",
                            "Digital": "digital",
                            "Services": "services",
                          };
                          return nameToKeyMap[name] || name.toLowerCase().replace(/ /g, "-");
                        };
                        
                        const stakeholderId = getStakeholderIdFromName(item.stakeholder, viewMode);

                        return (
                          <g key={item.stakeholder}>
                            {/* Line from center to endpoint */}
                            <line
                              x1={centerX}
                              y1={centerY}
                              x2={endX}
                              y2={endY}
                              stroke={color}
                              strokeWidth={5}
                              strokeLinecap="round"
                              opacity={0.95}
                              style={{
                                transition:
                                  "x2 800ms cubic-bezier(0.4, 0, 0.2, 1) 100ms, y2 800ms cubic-bezier(0.4, 0, 0.2, 1) 100ms, stroke 800ms cubic-bezier(0.4, 0, 0.2, 1) 100ms",
                              }}
                            />

                            {/* Circle at endpoint - Interactive for power panel */}
                            <circle
                              cx={endX}
                              cy={endY}
                              r={circleRadius}
                              fill={color}
                              opacity={0.9}
                              filter="url(#iconShadow)"
                              style={{
                                transition:
                                  "cx 800ms cubic-bezier(0.4, 0, 0.2, 1) 150ms, cy 800ms cubic-bezier(0.4, 0, 0.2, 1) 150ms, r 800ms cubic-bezier(0.4, 0, 0.2, 1) 150ms, fill 800ms cubic-bezier(0.4, 0, 0.2, 1) 150ms",
                              }}
                              data-testid={`power-dot-${stakeholderId}`}
                            />
                            
                            {/* Larger transparent overlay for better click area */}
                            <circle
                              cx={endX}
                              cy={endY}
                              r={Math.max(circleRadius, 20)}
                              fill="transparent"
                              style={{
                                cursor: "pointer",
                                transition:
                                  "cx 800ms cubic-bezier(0.4, 0, 0.2, 1) 150ms, cy 800ms cubic-bezier(0.4, 0, 0.2, 1) 150ms",
                              }}
                              onMouseEnter={(e) => {
                                if (!isMobile) {
                                  // Desktop: show immediately on hover
                                  setPowerPanelStakeholder(stakeholderId);
                                  setPowerPanelOpen(true);
                                  setPowerPanelPinned(false);
                                  setPowerPanelPosition({ x: e.clientX, y: e.clientY });
                                }
                              }}
                              onMouseMove={(e) => {
                                if (!isMobile && powerPanelOpen && !powerPanelPinned && powerPanelStakeholder === stakeholderId) {
                                  // Update tooltip position to follow mouse (only if not pinned)
                                  setPowerPanelPosition({ x: e.clientX, y: e.clientY });
                                }
                              }}
                              onMouseLeave={() => {
                                if (!isMobile && !powerPanelPinned) {
                                  // Close panel immediately when mouse leaves (unless pinned)
                                  setPowerPanelOpen(false);
                                  setPowerPanelStakeholder(null);
                                  setPowerPanelPosition(null);
                                }
                              }}
                              onClick={() => {
                                if (isMobile) {
                                  // Mobile: tap to toggle panel
                                  if (powerPanelOpen && powerPanelStakeholder === stakeholderId) {
                                    setPowerPanelOpen(false);
                                    setPowerPanelStakeholder(null);
                                  } else {
                                    setPowerPanelStakeholder(stakeholderId);
                                    setPowerPanelOpen(true);
                                    setPowerPanelPinned(true);
                                  }
                                } else {
                                  // Desktop: click to pin/unpin
                                  setPowerPanelPinned(!powerPanelPinned);
                                }
                              }}
                            />

                            {/* Icon inside circle - only render if circle is large enough */}
                            {showIcon && (
                              <foreignObject
                                x={endX - iconSize / 2}
                                y={endY - iconSize / 2}
                                width={iconSize}
                                height={iconSize}
                              >
                                <div className="flex items-center justify-center w-full h-full">
                                  <IconComponent
                                    style={{
                                      width: iconSize,
                                      height: iconSize,
                                      color: "white",
                                    }}
                                  />
                                </div>
                              </foreignObject>
                            )}

                            {/* Label below circle */}
                            <foreignObject
                              x={labelX - 50}
                              y={labelY - 10}
                              width={100}
                              height={40}
                            >
                              <div className="flex flex-col items-center justify-center text-center">
                                <span className="text-xs md:text-sm font-semibold text-card-foreground">
                                  {item.stakeholder}
                                </span>
                              </div>
                            </foreignObject>
                          </g>
                        );
                      })}

                      {/* Center dot */}
                      <circle
                        cx={450}
                        cy={300}
                        r={4}
                        fill="hsl(var(--muted-foreground))"
                        opacity={0.5}
                      />
                    </svg>
                  </div>

                  {/* Cards with absolute positioning around the SVG */}
                  {chartData.map((item: any, index: number) => {
                    const stakeholderId =
                      viewMode === "main"
                        ? item.stakeholder.toLowerCase()
                        : SUB_STAKEHOLDER_CONFIG[viewMode].keys[index];

                    const justification =
                      viewMode === "main"
                        ? currentScenario.justifications[timeframe][
                            stakeholderId as keyof typeof currentScenario.justifications.immediate
                          ]
                        : currentScenario.subStakeholders[
                            viewMode as keyof typeof currentScenario.subStakeholders
                          ].justifications[timeframe][stakeholderId];

                    // Determine positioning based on stakeholder name for main view or index for sub-stakeholder view
                    const getCardPositioning = (
                      stakeholder: string,
                      itemIndex: number,
                      isSubView: boolean,
                    ) => {
                      // Responsive values - mobile vs desktop
                      // Use top positioning for all cards so they expand downward naturally
                      const topRowTop = isMobile ? "4px" : "8px"; // Top row cards
                      const bottomRowTop = isMobile ? "260px" : "312px"; // Bottom row cards - positioned lower (80% of 390)
                      const centerTop = isMobile ? "450px" : "416px"; // Patients card - below bottom row (80% of 520)
                      const cardWidth = isMobile ? "150px" : "220px";
                      const centerWidth = isMobile ? "170px" : "240px";
                      const leftRightPos = isMobile ? "4px" : "8px";

                      // For sub-stakeholder views, use index-based positioning with remapping
                      if (isSubView) {
                        const positions = [
                          {
                            position: { top: topRowTop, left: leftRightPos },
                            width: cardWidth,
                            textAlign: "text-left",
                          }, // 0: top-left
                          {
                            position: {
                              top: topRowTop,
                              right: leftRightPos,
                            },
                            width: cardWidth,
                            textAlign: "text-right",
                          }, // 1: top-right
                          {
                            position: {
                              top: bottomRowTop,
                              left: leftRightPos,
                            },
                            width: cardWidth,
                            textAlign: "text-left",
                          }, // 2: bottom-left
                          {
                            position: {
                              top: bottomRowTop,
                              right: leftRightPos,
                            },
                            width: cardWidth,
                            textAlign: "text-right",
                          }, // 3: bottom-right
                          {
                            position: {
                              top: centerTop,
                              left: "50%",
                              transform: "translateX(-50%)",
                            },
                            width: centerWidth,
                            textAlign: "text-center",
                          }, // 4: bottom-center
                        ];
                        // Remap indices: 0→bottom-center, 1→bottom-left, 2→top-left, 3→top-right, 4→bottom-right
                        const indexMapping = [4, 2, 0, 1, 3];
                        const mappedIndex = indexMapping[itemIndex] ?? 4;
                        return positions[mappedIndex];
                      }

                      // For main view, use name-based positioning
                      const name = stakeholder.toLowerCase();

                      if (
                        name.includes("government") ||
                        name.includes("program")
                      ) {
                        return {
                          position: { top: topRowTop, right: leftRightPos },
                          width: cardWidth,
                          textAlign: "text-right",
                        };
                      } else if (
                        name.includes("payer") ||
                        name.includes("insurer")
                      ) {
                        return {
                          position: { top: topRowTop, left: leftRightPos },
                          width: cardWidth,
                          textAlign: "text-left",
                        };
                      } else if (
                        name.includes("provider") ||
                        name.includes("hospital")
                      ) {
                        return {
                          position: {
                            top: bottomRowTop,
                            left: leftRightPos,
                          },
                          width: cardWidth,
                          textAlign: "text-left",
                        };
                      } else if (
                        name.includes("patient") ||
                        name.includes("commercial")
                      ) {
                        return {
                          position: {
                            top: centerTop,
                            left: "50%",
                            transform: "translateX(-50%)",
                          },
                          width: centerWidth,
                          textAlign: "text-center",
                        };
                      } else {
                        // Suppliers or others - bottom right
                        return {
                          position: {
                            top: bottomRowTop,
                            right: leftRightPos,
                          },
                          width: cardWidth,
                          textAlign: "text-right",
                        };
                      }
                    };

                    const positioning = getCardPositioning(
                      item.stakeholder,
                      index,
                      viewMode !== "main",
                    );

                    // Icon mapping for sub-stakeholders
                    const getSubStakeholderIcon = (stakeholder: string) => {
                      const iconMap: Record<string, any> = {
                        // Patients sub-stakeholders (Coverage Model Focus)
                        Commercial: Briefcase,
                        Medicare: Users,
                        Medicaid: Heart,
                        Individual: UserCheck,
                        Uninsured: UserX,
                        // Providers sub-stakeholders (Economic/Organizational Model Focus)
                        Hospitals: Hospital,
                        Physicians: Stethoscope,
                        Behavioral: Brain,
                        "Post-Acute": Bed,
                        Ambulatory: Activity,
                        // Payers sub-stakeholders (Risk-Bearing Model Focus)
                        Insurers: Shield,
                        Employers: Building2,
                        PBMs: Pill,
                        "Medicare Adv": Users,
                        "Medicaid MCO": Heart,
                        // Government sub-stakeholders (Political Entity + Function Focus)
                        "Federal Exec": Building,
                        Congress: Landmark,
                        "State Gov": MapPin,
                        Regulatory: Scale,
                        "Public Health": HeartPulse,
                        // Suppliers sub-stakeholders (Product/Service Type Focus)
                        Pharma: Tablets,
                        Devices: Wrench,
                        "Health IT": Laptop,
                        Digital: Smartphone,
                        Services: Briefcase,
                      };
                      return iconMap[stakeholder] || Package;
                    };

                    const IconComponent =
                      viewMode === "main"
                        ? item.stakeholder === "Patients"
                          ? Users
                          : item.stakeholder === "Providers"
                            ? Building2
                            : item.stakeholder === "Payers"
                              ? CreditCard
                              : item.stakeholder === "Government"
                                ? Landmark
                                : Package
                        : getSubStakeholderIcon(item.stakeholder);

                    // Determine if this card is expanded
                    const isExpanded = expandedCards.has(stakeholderId);
                    
                    // Get theoretical and actual values for comparison row (ensure integers)
                    // Handle both formats: theoretical can be a number OR an object with {score, power}
                    let rawTheoretical = viewMode === "main" 
                      ? (currentScenario.theoreticalImpacts?.[timeframe]?.[stakeholderId] || item.theoretical || 0)
                      : (currentScenario.subStakeholders?.[viewMode]?.theoreticalImpacts?.[timeframe]?.[stakeholderId] || item.theoretical || 0);
                    
                    const theoreticalValue = Math.round(
                      typeof rawTheoretical === 'object' && rawTheoretical !== null
                        ? (rawTheoretical.score ?? 0)
                        : rawTheoretical
                    );
                    
                    const actualValue = Math.round(item.score);
                    
                    // Get current power value (extract from PowerProfile or use directly)
                    const currentPowerValue = currentPower[stakeholderId];
                    const powerValue = typeof currentPowerValue === 'number' 
                      ? currentPowerValue 
                      : currentPowerValue?.policyPower || 5;
                    
                    // Check if there's an active power dimension
                    const activeDimension = getActivePowerDimension(currentScenario?.scenarioType);
                    const hasActiveDimension = !!activeDimension;

                    return (
                      <div
                        key={item.stakeholder}
                        className={`absolute rounded-lg p-1 md:p-1.5 bg-transparent z-10 card-transition ${positioning.textAlign} ${
                          affectedStakeholders.has(stakeholderId)
                            ? "animate-pulse ring-2 ring-purple-400 dark:ring-purple-600"
                            : "ring-0"
                        }`}
                        style={{
                          ...positioning.position,
                          width: positioning.width,
                        }}
                        data-testid={`card-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                      >
                        {/* Clickable Card Header */}
                        <div
                          onClick={() => toggleCardExpansion(stakeholderId)}
                          className="cursor-pointer"
                        >
                          <div className="flex flex-col gap-0.5">
                            {/* Top row: Icon, Name, Chevron */}
                            <div
                              className={`flex items-center ${positioning.textAlign === "text-right" ? "justify-end" : positioning.textAlign === "text-center" ? "justify-center" : "justify-start"} gap-1`}
                            >
                              {positioning.textAlign !== "text-right" && (
                                <div>
                                  <IconComponent
                                    className="w-3 h-3 text-foreground"
                                  />
                                </div>
                              )}
                              {viewMode !== "main" ? (
                                <span
                                  className="font-semibold text-xs"
                                  data-testid={`text-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                                >
                                  {item.stakeholder}
                                </span>
                              ) : (
                                <span
                                  className="font-semibold text-xs"
                                  data-testid={`text-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                                >
                                  {item.stakeholder}
                                </span>
                              )}
                              {positioning.textAlign === "text-right" && (
                                <div>
                                  <IconComponent
                                    className="w-3 h-3 text-foreground"
                                  />
                                </div>
                              )}
                              {/* Chevron Icon */}
                              {isExpanded ? (
                                <ChevronUp className="w-3 h-3 transition-transform duration-200" />
                              ) : (
                                <ChevronDown className="w-3 h-3 transition-transform duration-200" />
                              )}
                            </div>
                            
                            {/* Bottom row: Impact label and score - always visible */}
                            <div
                              className={`flex items-center gap-1 ${positioning.textAlign === "text-right" ? "justify-end" : positioning.textAlign === "text-center" ? "justify-center" : "justify-start"}`}
                            >
                              <span
                                className="text-xs px-1 py-0.5 rounded text-white"
                                style={{
                                  backgroundColor: getScoreGradientColor(
                                    item.score,
                                  ),
                                }}
                                data-testid={`score-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                              >
                                {item.mechanismLabel || getImpactLabel(item.score)}
                              </span>
                              <span className="text-xs font-medium">{actualValue}</span>
                            </div>
                          </div>

                          {/* Truncated Justification (collapsed state) */}
                          {!isExpanded && (
                            <div className="mt-1">
                              <p
                                className="text-[11px] md:text-xs text-gray-700 dark:text-gray-300 leading-tight line-clamp-2"
                                data-testid={`justification-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                              >
                                {stripPowerReferences(justification)}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Expanded Content */}
                        {isExpanded && (
                          <div className="mt-1">
                            {/* Full Justification */}
                            <p
                              className="text-[11px] md:text-xs text-gray-700 dark:text-gray-300 leading-tight py-1 md:py-0"
                              data-testid={`justification-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                            >
                              {stripPowerReferences(justification)}
                            </p>

                            {/* Theoretical→Actual Comparison Row */}
                            <div className="mt-1 text-[10px] md:text-xs text-muted-foreground">
                              <span>Theoretical: {theoreticalValue} → Actual: {actualValue} (power: {Math.round(powerValue)}/10)</span>
                            </div>

                            {/* Power Controls (only if active dimension) */}
                            {hasActiveDimension && (() => {
                              const constraints =
                                viewMode === "main"
                                  ? mainPowerConstraints[stakeholderId]
                                  : (subPowerConstraints as any)[stakeholderId];

                              if (!constraints) return null;

                              const power =
                                currentPower[stakeholderId] || constraints.default;
                              // Extract numeric power value
                              const numericPower = typeof power === 'number' ? power : power?.policyPower || constraints.default;
                              // Fixed 1-10 scale for bar fill
                              const percentage = (numericPower / 10) * 100;
                              const atMin = numericPower <= constraints.min;
                              const atMax = numericPower >= constraints.max;

                              return (
                                <div className="mt-1.5 md:mt-2">
                                  {/* Power controls - no numeric labels */}
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        adjustPower(stakeholderId, -1, e);
                                      }}
                                      disabled={atMin}
                                      className={`flex-shrink-0 w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center bg-muted border border-border hover-elevate active-elevate-2 transition-all duration-500 ${atMin ? "opacity-30 cursor-not-allowed" : ""}`}
                                      data-testid={`button-power-minus-${stakeholderId}`}
                                      aria-label="Decrease power"
                                    >
                                      <Minus className="w-2.5 h-2.5 md:w-3 md:h-3" />
                                    </button>

                                    <div className="flex-1 bg-muted rounded-full h-2.5 overflow-hidden">
                                      <div
                                        className="h-full bg-purple-600 power-bar-transition"
                                        style={{
                                          width: `${percentage}%`,
                                        }}
                                        data-testid={`power-bar-${stakeholderId}`}
                                      />
                                    </div>

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        adjustPower(stakeholderId, 1, e);
                                      }}
                                      disabled={atMax}
                                      className={`flex-shrink-0 w-4 h-4 md:w-5 md:h-5 rounded-full flex items-center justify-center bg-muted border border-border hover-elevate active-elevate-2 transition-all duration-500 ${atMax ? "opacity-30 cursor-not-allowed" : ""}`}
                                      data-testid={`button-power-plus-${stakeholderId}`}
                                      aria-label="Increase power"
                                    >
                                      <Plus className="w-2.5 h-2.5 md:w-3 md:h-3" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })()}

                            {/* Drill-down button (main view only) */}
                            {viewMode === "main" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDrillDown(stakeholderId);
                                }}
                                className={`mt-0.5 md:mt-1 text-xs text-primary hover:underline font-medium flex items-center gap-1 ${positioning.textAlign === "text-right" ? "ml-auto" : ""}`}
                                data-testid={`button-drill-down-${stakeholderId}`}
                              >
                                Drill-down →
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons - Positioned in corners */}
                <div className="h-10 md:h-12 relative">
                  {/* Reset button - bottom-left */}
                  <div className="absolute bottom-0 left-0">
                    <button
                      onClick={resetPower}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-muted/80 hover-elevate active-elevate-2 rounded-md border border-border shadow-sm text-xs md:text-sm font-medium text-foreground"
                      data-testid="button-reset-power"
                    >
                      <RotateCcw className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      <span className="hidden md:inline">
                        Reset to Defaults
                      </span>
                      <span className="md:hidden">Reset</span>
                    </button>
                  </div>

                  {/* Recalculate button - bottom-right */}
                  <div className="absolute bottom-0 right-0">
                    <button
                      onClick={handleRecalculateJustifications}
                      disabled={
                        !currentScenario ||
                        !isPowerModified ||
                        recalculateJustificationsMutation.isPending
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white rounded-md border border-purple-700 shadow-sm text-xs md:text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      data-testid="button-recalculate-justifications"
                    >
                      <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      <span className="hidden md:inline">
                        Recalculate Justifications
                      </span>
                      <span className="md:hidden">Recalculate</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>
                  Select a scenario from above or generate a new analysis to
                  view the starburst chart.
                </p>
              </div>
            )}
          </div>

          {/* Footer - Contact Section */}
          <div className="mt-2 md:mt-3 pt-1.5 md:pt-2 border-t border-border">
            <div className="text-center">
              <div className="flex justify-center items-center gap-2 md:gap-3">
                <p className="text-xs md:text-sm text-muted-foreground">
                  Have feedback or questions? Contact Andrew here:
                </p>
                <a
                  href="https://www.linkedin.com/in/tsang1219/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm md:text-base text-primary hover:underline flex items-center gap-1.5"
                  data-testid="link-linkedin"
                >
                  <svg
                    className="w-4 h-4 md:w-5 md:h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                  LinkedIn
                </a>
                <a
                  href="https://healthisotherpeople.substack.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm md:text-base text-primary hover:underline flex items-center gap-1.5"
                  data-testid="link-substack"
                >
                  <svg
                    className="w-4 h-4 md:w-5 md:h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
                  </svg>
                  Substack
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Modal - shows during generation or sub-stakeholder loading */}
      <Dialog
        open={
          generateMutation.isPending || !!loadingSubStakeholder || isGenerating
        }
        onOpenChange={() => {}}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              {loadingSubStakeholder
                ? "Loading Sub-Categories"
                : isGenerating && !generateMutation.isPending
                  ? "Processing..."
                  : "Generating Analysis"}
            </DialogTitle>
          </DialogHeader>
          <div className="p-6 text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
            <p
              className="text-sm text-muted-foreground italic mb-4"
              data-testid="loading-quote"
            >
              "{loadingQuote}"
            </p>
            {(generateMutation.isPending || isGenerating) && (
              <>
                <div className="w-full bg-secondary rounded-full h-2.5 mb-2">
                  <div
                    className="bg-primary h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${loadingProgress}%` }}
                    data-testid="progress-bar"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round(loadingProgress)}%
                </p>
              </>
            )}
            {loadingSubStakeholder && (
              <p className="text-sm text-muted-foreground">
                Analyzing {loadingSubStakeholder} sub-categories...
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Power Change Tooltip - appears near click with fade animation */}
      {powerChangeTooltip && (
        <div
          className={`fixed z-50 px-2 py-1 bg-purple-600 text-white text-xs font-medium rounded shadow-lg pointer-events-none transition-opacity duration-500 ${
            powerChangeTooltip.visible ? "opacity-100" : "opacity-0"
          }`}
          style={{
            left: powerChangeTooltip.x + 10,
            top: powerChangeTooltip.y - 25,
          }}
          data-testid="power-change-tooltip"
        >
          {powerChangeTooltip.change}
        </div>
      )}

      {/* Sub-Stakeholder Detail Dialog */}
      {detailDialogOpen && (
        <SubStakeholderDetailDialog
          mainStakeholder={detailDialogOpen.mainStakeholder}
          subStakeholderKey={detailDialogOpen.subStakeholderKey}
          isOpen={true}
          onClose={() => setDetailDialogOpen(null)}
        />
      )}

      {/* Power Display Panel - Desktop (Popover) and Mobile (Sheet) */}
      {powerPanelStakeholder && currentScenario && (() => {
        const stakeholderId = powerPanelStakeholder;
        
        // Get icon and name
        const iconMap: Record<string, any> = {
          patients: Users,
          providers: Building2,
          payers: CreditCard,
          government: Landmark,
          suppliers: Package,
          medicare: Heart,
          medicaid: UserCheck,
          uninsured: UserX,
          "private-insured": Shield,
          advocacy: Megaphone,
          "hospital-systems": Hospital,
          "independent-physicians": Stethoscope,
          behavioral: Brain,
          "post-acute": Bed,
          ambulatory: Activity,
          insurers: Shield,
          employers: Building,
          pbms: Pill,
          "gov-programs": BadgeDollarSign,
          brokers: Handshake,
          "program-admin": FileText,
          regulatory: Scale,
          "public-health": HeartPulse,
          policy: BookOpen,
          "state-local": MapPin,
          pharma: Tablets,
          devices: Syringe,
          "health-it": Laptop,
          digital: Smartphone,
          services: Wrench,
        };
        const IconComponent = iconMap[stakeholderId] || Package;
        
        // Get stakeholder name
        const nameMap: Record<string, string> = {
          patients: "Patients",
          providers: "Providers",
          payers: "Payers",
          government: "Government",
          suppliers: "Suppliers",
          medicare: "Medicare",
          medicaid: "Medicaid",
          uninsured: "Uninsured",
          "private-insured": "Private Insured",
          advocacy: "Advocacy",
          "hospital-systems": "Hospital Systems",
          "independent-physicians": "Independent Physicians",
          behavioral: "Behavioral",
          "post-acute": "Post-Acute",
          ambulatory: "Ambulatory",
          insurers: "Insurers",
          employers: "Employers",
          pbms: "PBMs",
          "gov-programs": "Gov Programs",
          brokers: "Brokers",
          "program-admin": "Program Admin",
          regulatory: "Regulatory",
          "public-health": "Public Health",
          policy: "Policy",
          "state-local": "State/Local",
          pharma: "Pharma",
          devices: "Devices",
          "health-it": "Health IT",
          digital: "Digital",
          services: "Services",
        };
        const stakeholderName = nameMap[stakeholderId] || stakeholderId;
        
        // Calculate power profile
        let powerProfile: any;
        if (viewMode === "main") {
          // Aggregate power for main stakeholders
          powerProfile = calculateAggregatePower(stakeholderId, currentPower);
        } else {
          // Individual sub-stakeholder power
          const mainStakeholder = viewMode;
          const subProfile = POWER_PROFILES[mainStakeholder]?.sub?.[stakeholderId];
          if (!subProfile) return null;
          
          // Ensure we have a PowerProfile object
          const currentPowerValue = currentPower[stakeholderId];
          if (currentPowerValue && typeof currentPowerValue === 'object') {
            powerProfile = currentPowerValue;
          } else {
            powerProfile = subProfile;
          }
        }
        
        // Get active dimension
        const activeDimension = getActivePowerDimension(currentScenario.scenarioType);
        
        // Get theoretical and actual impacts
        let theoreticalImpact = 0;
        let actualImpact = 0;
        let justification = "";
        
        if (viewMode === "main") {
          theoreticalImpact = currentScenario.theoreticalImpacts?.[timeframe]?.[stakeholderId] || 0;
          actualImpact = currentScenario.impacts?.[timeframe]?.[stakeholderId]?.score || 0;
          justification = currentScenario.justifications?.[timeframe]?.[stakeholderId] || "";
        } else {
          const subData = currentScenario.subStakeholders?.[viewMode];
          theoreticalImpact = subData?.theoreticalImpacts?.[timeframe]?.[stakeholderId] || 0;
          actualImpact = subData?.impacts?.[timeframe]?.[stakeholderId]?.score || 0;
          justification = subData?.justifications?.[timeframe]?.[stakeholderId] || "";
        }
        
        // Strip power references from justification
        justification = stripPowerReferences(justification);
        
        // Get icon color
        const iconColor = getScoreGradientColor(actualImpact);
        
        const panelContent = (
          <PowerDisplayPanel
            stakeholderName={stakeholderName}
            stakeholderIcon={IconComponent}
            scenarioType={currentScenario.scenarioType}
            activeDimension={activeDimension}
            powerProfile={powerProfile}
            theoreticalImpact={theoreticalImpact}
            actualImpact={actualImpact}
            justification={justification}
            iconColor={iconColor}
            isPinned={powerPanelPinned}
            onPinToggle={isMobile ? undefined : () => setPowerPanelPinned(!powerPanelPinned)}
          />
        );
        
        if (isMobile) {
          // Mobile: Sheet (drawer from bottom)
          return (
            <Sheet open={powerPanelOpen} onOpenChange={setPowerPanelOpen}>
              <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="sr-only">Power Details</SheetTitle>
                </SheetHeader>
                {panelContent}
              </SheetContent>
            </Sheet>
          );
        } else {
          // Desktop: Fixed positioned panel (follows cursor or pinned)
          return powerPanelOpen ? (
            <div 
              data-power-panel="true"
              className={`fixed z-50 bg-card border border-border rounded-lg shadow-lg transition-opacity duration-200 ${powerPanelPinned ? 'pointer-events-auto' : 'pointer-events-none'}`}
              role="region"
              aria-label="Power Details"
              style={{
                left: powerPanelPosition ? `${powerPanelPosition.x + 15}px` : '50%',
                top: powerPanelPosition ? `${powerPanelPosition.y + 15}px` : '50%',
                transform: powerPanelPosition ? 'none' : 'translate(-50%, -50%)',
              }}
            >
              {panelContent}
              {powerPanelPinned && (
                <button
                  onClick={() => {
                    setPowerPanelPinned(false);
                    setPowerPanelOpen(false);
                    setPowerPanelStakeholder(null);
                    setPowerPanelPosition(null);
                  }}
                  className="absolute top-2 right-2 p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground"
                  title="Close"
                >
                  ×
                </button>
              )}
            </div>
          ) : null;
        }
      })()}
    </div>
  );
}
