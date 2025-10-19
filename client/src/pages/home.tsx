import { useState, useEffect } from "react";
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

export default function HomePage() {
  const queryClient = useQueryClient();
  const [currentScenarioId, setCurrentScenarioId] = useState("");
  const [timeframe, setTimeframe] = useState<
    "immediate" | "fiveYear" | "tenYear"
  >("immediate");
  const [viewMode, setViewMode] = useState("main");
  const [loadingQuote, setLoadingQuote] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [formData, setFormData] = useState({
    changeType: "policy" as const,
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
  const [isMobile, setIsMobile] = useState(() => {
    // Initialize on mount
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const { data: scenarios = [] } = useQuery({
    queryKey: ["/api/scenarios"],
  });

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
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/scenarios/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scenarios"] });
      if (scenarios.length > 0) {
        setCurrentScenarioId(scenarios[0].id);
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
      setLoadingSubStakeholder(null);
      // Switch to the sub-stakeholder view
      setViewMode(variables.stakeholder);
    },
    onError: () => {
      setLoadingSubStakeholder(null);
    },
  });

  useEffect(() => {
    if (scenarios.length > 0 && !currentScenarioId) {
      setCurrentScenarioId(scenarios[0].id);
    }
  }, [scenarios, currentScenarioId]);

  useEffect(() => {
    if (currentScenario) {
      setViewMode("main");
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
    if (formData.changeDrivers.length === 0) {
      validationErrors.push("Select at least one change driver");
    }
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
      // Need to generate sub-stakeholders
      setLoadingSubStakeholder(stakeholder);
      generateSubStakeholdersMutation.mutate({
        scenarioId: currentScenario.id,
        stakeholder,
      });
    }
  };

  const chartData = currentScenario
    ? formatChartData(currentScenario, timeframe, viewMode)
    : [];

  const exampleScenarios = [
    "Mandatory AI-powered prior authorization for all procedures over $10,000",
    "Medicare negotiates prices for top 25 prescription medications",
    "Nurse practitioners granted full practice authority in all states",
    "Federal ban on hospital mergers in markets with fewer than 3 health systems",
  ];

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-3 md:px-8 md:py-2">
        <div className="mb-2 md:mb-3">
          <h1 className="text-2xl md:text-4xl font-bold mb-1 md:mb-2 text-foreground">
            Healthcare Five-Way Seesaw v2
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Weighing the Tradeoffs on the Seesaw
          </p>
        </div>

        <div className="flex flex-col gap-1 md:gap-2">
          {/* Generate New Analysis - Updated Layout */}
          <div className="bg-card border border-card-border rounded-lg p-3 md:p-4">
            <div className="flex items-center justify-between mb-4">
              {showAdvancedFields && (
                <button
                  onClick={() => setShowAdvancedFields(false)}
                  className="p-1 hover-elevate active-elevate-2 rounded-md text-muted-foreground hover:text-foreground transition-colors"
                  title="Collapse form"
                  data-testid="button-collapse-form"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {/* Always visible: Description */}
              <div>
                <label className="block text-xs md:text-sm font-medium mb-1 md:mb-2 text-card-foreground">
                  Describe a healthcare scenario change (50-500 characters)
                </label>
                <div>
                  <div className="flex gap-2 items-start">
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
                      className="px-2 md:px-3 py-2 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm w-[60%] md:w-[80%]"
                      disabled={generateMutation.isPending}
                      data-testid="textarea-description"
                    />
                    <button
                      onClick={handleGenerate}
                      disabled={generateMutation.isPending}
                      className="bg-primary text-primary-foreground px-2 md:px-3 py-2 rounded-md text-sm font-medium hover-elevate active-elevate-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 md:gap-2 whitespace-nowrap w-[40%] md:w-[15%]"
                      data-testid="button-generate"
                    >
                      {generateMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{Math.round(loadingProgress)}%</span>
                        </>
                      ) : (
                        <span>Generate</span>
                      )}
                    </button>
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
                  <div className="flex flex-col md:flex-row gap-2 md:gap-4">
                    <div className="w-full md:w-1/3">
                      <label className="block text-xs md:text-sm font-medium mb-1 md:mb-2 text-foreground md:text-card-foreground">
                        Change Type
                      </label>
                      <select
                        value={formData.changeType}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            changeType: e.target.value as any,
                          })
                        }
                        className="w-full px-2 md:px-3 py-1.5 md:py-2 text-sm bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        disabled={generateMutation.isPending}
                        data-testid="select-change-type"
                      >
                        <option value="policy">Policy/Regulatory</option>
                        <option value="technology">Technology</option>
                        <option value="business">Business Model</option>
                        <option value="market">Market Structure</option>
                      </select>
                    </div>

                    <div className="flex-1">
                      <label className="block text-xs md:text-sm font-medium mb-1 md:mb-2 text-foreground md:text-card-foreground">
                        Change Drivers
                      </label>
                      <div className="flex gap-1.5 md:gap-2 overflow-x-auto md:flex-wrap pb-2 md:pb-0">
                        {[
                          "Federal government",
                          "State government",
                          "Private sector",
                          "Technology disruption",
                          "Market forces",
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
                            className={`px-2 md:px-3 py-1.5 md:py-2 rounded-md text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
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
            <div className="bg-card border border-card-border rounded-lg p-3 md:p-4">
              <div className="flex gap-2 md:gap-6">
                <div className="w-[65%] md:flex-1">
                  <label className="block text-xs md:text-sm font-medium mb-1 md:mb-2 text-card-foreground">
                    Saved Scenarios
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={currentScenarioId}
                      onChange={(e) => setCurrentScenarioId(e.target.value)}
                      className="flex-1 px-2 md:px-3 py-1.5 md:py-2 text-sm bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      data-testid="select-scenario"
                    >
                      {scenarios.map((s: any) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    {currentScenarioId &&
                      !currentScenarioId.startsWith("ex_") && (
                        <button
                          onClick={() => handleDelete(currentScenarioId)}
                          className="px-2 md:px-3 py-1.5 md:py-2 bg-destructive/10 text-destructive rounded-md hover-elevate active-elevate-2"
                          title="Delete scenario"
                          data-testid="button-delete"
                        >
                          <Trash2 className="w-3.5 md:w-4 h-3.5 md:h-4" />
                        </button>
                      )}
                  </div>
                </div>

                {currentScenario && (
                  <div className="w-[35%] md:flex-none min-w-0">
                    <label className="block text-xs md:text-sm font-medium mb-1 md:mb-2 text-card-foreground">
                      Time Horizon
                    </label>
                    <div className="flex gap-1 flex-wrap">
                      {[
                        { value: "immediate", label: "Now" },
                        { value: "fiveYear", label: "5Y" },
                        { value: "tenYear", label: "10Y" },
                      ].map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => setTimeframe(value as any)}
                          className={`py-1.5 md:py-2 px-2 md:px-3 rounded-md text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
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
          <div className="md:p-6">
            {currentScenario ? (
              <>
                <div className="mb-1 md:mb-2">
                  <div className="flex items-start justify-between gap-2 mb-1 md:mb-1.5">
                    <h2
                      className="text-lg md:text-xl font-semibold text-foreground md:text-card-foreground"
                      data-testid="scenario-name"
                    >
                      {currentScenario.name}
                    </h2>
                    {currentScenario.confidenceLevel && (
                      <div className="inline-block px-1.5 md:px-2 py-0.5 bg-muted rounded text-xs flex-shrink-0">
                        <span className="font-medium">
                          <span className="md:hidden">Conf:</span>
                          <span className="hidden md:inline">Confidence:</span>
                        </span>{" "}
                        {currentScenario.confidenceLevel}
                      </div>
                    )}
                  </div>
                  <div className="p-2 bg-muted/30 rounded-md">
                    <p
                      className="text-sm text-foreground leading-snug"
                      data-testid="scenario-description"
                    >
                      {currentScenario.description}
                    </p>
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
                <div className="relative max-w-6xl mx-auto min-h-[380px] md:min-h-[450px] pb-20">
                  {/* SVG Chart - centered */}
                  <div
                    className="flex justify-center overflow-visible"
                    data-testid="starburst-chart"
                  >
                    <svg
                      className="overflow-visible w-[280px] h-[280px] md:w-[700px] md:h-[700px] border-2 border-red-500"
                      viewBox="0 0 700 700"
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
                        const centerX = 350;
                        const centerY = 350;

                        // Calculate line length with baseline positioning
                        // Score = 0 stays at baseline, negative moves toward center, positive moves away
                        const maxRadius = 700 / 2 - 150;
                        const baselineRadius = maxRadius * 0.6; // Fixed position for score = 0

                        // Clamp score to valid range and calculate line length
                        const clampedScore = Math.max(
                          -10,
                          Math.min(10, item.score),
                        );
                        const scoreRatio = clampedScore / 10; // -1 to +1
                        const lineLength =
                          baselineRadius +
                          scoreRatio * (maxRadius - baselineRadius);

                        // Circle radius based on stakeholder power (1-10)
                        const powerScore = item.power || 5; // Default to medium power if missing
                        const circleRadius = getDotSize(powerScore);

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

                        // Icon size proportional to circle radius
                        const iconSize = circleRadius * 1.2;
                        // Always show icon since we have baseline positioning
                        const showIcon = true;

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
                                  "x2 0.5s ease, y2 0.5s ease, stroke 0.5s ease",
                              }}
                            />

                            {/* Circle at endpoint */}
                            <circle
                              cx={endX}
                              cy={endY}
                              r={circleRadius}
                              fill={color}
                              opacity={0.9}
                              filter="url(#iconShadow)"
                              style={{
                                transition:
                                  "cx 0.5s ease, cy 0.5s ease, r 0.5s ease, fill 0.5s ease",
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
                                <span className="text-sm font-semibold text-card-foreground">
                                  {item.stakeholder}
                                </span>
                              </div>
                            </foreignObject>
                          </g>
                        );
                      })}

                      {/* Center dot */}
                      <circle
                        cx={200}
                        cy={200}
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
                      // Responsive values - mobile vs desktop (moved closer to SVG edges)
                      const topBottomPos = isMobile ? "4px" : "10px";
                      const centerBottom = isMobile ? "-50px" : "-70px";
                      const cardWidth = isMobile ? "150px" : "220px";
                      const centerWidth = isMobile ? "170px" : "240px";
                      const leftRightPos = isMobile ? "4px" : "10px";

                      // For sub-stakeholder views, use index-based positioning with remapping
                      if (isSubView) {
                        const positions = [
                          {
                            position: { top: topBottomPos, left: leftRightPos },
                            width: cardWidth,
                            textAlign: "text-left",
                          }, // 0: top-left
                          {
                            position: {
                              top: topBottomPos,
                              right: leftRightPos,
                            },
                            width: cardWidth,
                            textAlign: "text-right",
                          }, // 1: top-right
                          {
                            position: {
                              bottom: topBottomPos,
                              left: leftRightPos,
                            },
                            width: cardWidth,
                            textAlign: "text-left",
                          }, // 2: bottom-left
                          {
                            position: {
                              bottom: topBottomPos,
                              right: leftRightPos,
                            },
                            width: cardWidth,
                            textAlign: "text-right",
                          }, // 3: bottom-right
                          {
                            position: {
                              bottom: centerBottom,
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
                          position: { top: topBottomPos, right: leftRightPos },
                          width: cardWidth,
                          textAlign: "text-right",
                        };
                      } else if (
                        name.includes("payer") ||
                        name.includes("insurer")
                      ) {
                        return {
                          position: { top: topBottomPos, left: leftRightPos },
                          width: cardWidth,
                          textAlign: "text-left",
                        };
                      } else if (
                        name.includes("provider") ||
                        name.includes("hospital")
                      ) {
                        return {
                          position: {
                            bottom: topBottomPos,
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
                            bottom: centerBottom,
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
                            bottom: topBottomPos,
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

                    return (
                      <div
                        key={item.stakeholder}
                        className={`absolute rounded-lg p-1.5 md:p-2 bg-transparent ${positioning.textAlign}`}
                        style={{
                          ...positioning.position,
                          width: positioning.width,
                        }}
                        data-testid={`card-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                      >
                        <div
                          className={`flex items-center mb-0.5 md:mb-1 ${positioning.textAlign === "text-right" ? "justify-end" : positioning.textAlign === "text-center" ? "justify-center" : "justify-start"} gap-1`}
                        >
                          {positioning.textAlign !== "text-right" && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div>
                                  <IconComponent
                                    className="w-3 h-3"
                                    style={{
                                      color: getScoreGradientColor(item.score),
                                      filter:
                                        "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2))",
                                    }}
                                  />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <p className="text-xs">{justification}</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                          <span
                            className="font-semibold text-xs"
                            data-testid={`text-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                          >
                            {item.stakeholder}
                          </span>
                          <span
                            className="text-xs px-1 py-0.5 rounded text-white"
                            style={{
                              backgroundColor: getScoreGradientColor(
                                item.score,
                              ),
                            }}
                            data-testid={`score-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                          >
                            {getImpactLabel(item.score)}
                          </span>
                          {positioning.textAlign === "text-right" && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div>
                                  <IconComponent
                                    className="w-3 h-3"
                                    style={{
                                      color: getScoreGradientColor(item.score),
                                      filter:
                                        "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.2))",
                                    }}
                                  />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <p className="text-xs">{justification}</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>

                        <p
                          className="text-[11px] md:text-xs text-gray-700 dark:text-gray-300 leading-tight"
                          data-testid={`justification-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                        >
                          {justification}
                        </p>
                        {viewMode === "main" && (
                          <button
                            onClick={() => handleDrillDown(stakeholderId)}
                            disabled={loadingSubStakeholder === stakeholderId}
                            className="mt-0.5 md:mt-1 text-xs text-primary hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                            data-testid={`button-drill-down-${stakeholderId}`}
                          >
                            {loadingSubStakeholder === stakeholderId ? (
                              <>
                                <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                <span className="text-xs">Analyzing...</span>
                              </>
                            ) : (
                              "View sub-categories →"
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend Button - Positioned bottom-right below cards */}
                <div className="h-24 relative">
                  <div className="absolute bottom-0 right-0">
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-muted/80 hover-elevate active-elevate-2 rounded-md border border-border shadow-sm text-xs md:text-sm font-medium text-foreground"
                          data-testid="button-legend"
                        >
                          <Info className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          Legend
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
                                political power who can resist policy changes or
                                capture benefits through lobbying (e.g.,
                                Hospital systems with power 9-10). Smaller dots
                                represent stakeholders with weak advocacy who
                                cannot protect their interests (e.g., Individual
                                patients with power 1-2).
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

                          {/* Seesaw Length */}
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
                                Longer spokes represent larger impacts (positive
                                or negative). The length shows how much a policy
                                change affects each stakeholder group,
                                regardless of direction.
                              </p>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {currentScenario.insights &&
                  currentScenario.insights.length > 0 && (
                    <div className="mt-4 md:mt-6 border-t md:border-card-border pt-3 md:pt-4">
                      <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3 text-foreground md:text-card-foreground">
                        Key Insights
                      </h3>
                      <div className="space-y-2 md:space-y-3">
                        {currentScenario.insights.map(
                          (insight: any, i: number) => (
                            <div
                              key={i}
                              className="p-2 md:p-4 bg-muted rounded-lg"
                              data-testid={`insight-${i}`}
                            >
                              <div className="flex flex-col gap-1">
                                <span className="text-[10px] md:text-xs font-semibold uppercase text-muted-foreground">
                                  {insight.type.replace("_", " ")}
                                </span>
                                <div className="flex-1">
                                  <p className="text-xs md:text-sm text-foreground">
                                    {insight.description}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  )}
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
        </div>
      </div>

      {/* Loading Modal - shows during generation or sub-stakeholder loading */}
      <Dialog
        open={generateMutation.isPending || !!loadingSubStakeholder}
        onOpenChange={() => {}}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              {loadingSubStakeholder
                ? "Loading Sub-Categories"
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
            {generateMutation.isPending && (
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
    </div>
  );
}
