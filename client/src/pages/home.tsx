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

const getChartSize = () => {
  if (typeof window === "undefined") return 600;
  return window.innerWidth > 768 ? 600 : Math.min(window.innerWidth - 40, 400);
};

export default function HomePage() {
  const queryClient = useQueryClient();
  const [currentScenarioId, setCurrentScenarioId] = useState("");
  const [timeframe, setTimeframe] = useState<
    "immediate" | "fiveYear" | "tenYear"
  >("immediate");
  const [viewMode, setViewMode] = useState("main");
  const [loadingQuote, setLoadingQuote] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [chartSize, setChartSize] = useState(getChartSize());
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
    const handleResize = () => setChartSize(getChartSize());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-foreground">
            Healthcare Radar
          </h1>
          <p className="text-muted-foreground">
            Analyze policy changes across the healthcare ecosystem using
            AI-powered stakeholder impact assessment
          </p>
        </div>

        <div className="space-y-4">
          {/* Generate New Analysis - Updated Layout */}
          <div className="bg-card rounded-lg border border-card-border p-6 pt-[0px] pb-[0px]">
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

            <div className="space-y-2">
              {/* Always visible: Description */}
              <div>
                <label className="block text-sm font-medium mb-2 text-card-foreground">
                  Describe a healthcare scenario change (50-500 characters)
                  <button
                    onClick={() => setShowExamples(!showExamples)}
                    className="ml-2 text-xs text-primary hover:underline"
                    data-testid="button-toggle-examples"
                  >
                    {showExamples ? "Hide" : "Show"} examples
                  </button>
                </label>
                {showExamples && (
                  <div className="mb-2 p-3 bg-muted rounded-md text-xs">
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
                      className="px-3 py-2 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      style={{ width: "80%" }}
                      disabled={generateMutation.isPending}
                      data-testid="textarea-description"
                    />
                    <button
                      onClick={handleGenerate}
                      disabled={generateMutation.isPending}
                      className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover-elevate active-elevate-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                      style={{ width: "20%" }}
                      data-testid="button-generate"
                    >
                      {generateMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="hidden sm:inline">
                            {Math.round(loadingProgress)}%
                          </span>
                        </>
                      ) : (
                        <span className="hidden sm:inline">Generate</span>
                      )}
                    </button>
                  </div>
                  <p
                    className="text-xs text-muted-foreground mt-1"
                    data-testid="text-char-count"
                    style={{ width: "80%" }}
                  >
                    {formData.description.length}/500
                  </p>
                </div>
              </div>

              {/* Show after focus on description */}
              {showAdvancedFields && (
                <>
                  <div className="flex gap-4">
                    <div style={{ width: "33%" }}>
                      <label className="block text-sm font-medium mb-2 text-card-foreground">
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
                        className="w-full px-3 py-2 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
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
                      <label className="block text-sm font-medium mb-2 text-card-foreground">
                        Change Drivers
                      </label>
                      <div className="flex flex-wrap gap-2">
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
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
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

                  {generateMutation.isPending && (
                    <div
                      className="p-4 bg-muted rounded-md text-center"
                      data-testid="loading-state"
                    >
                      <p
                        className="text-sm text-muted-foreground italic"
                        data-testid="loading-quote"
                      >
                        "{loadingQuote}"
                      </p>
                      <div className="mt-3 w-full bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-500"
                          style={{ width: `${loadingProgress}%` }}
                          data-testid="progress-bar"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Saved Scenarios and Time Horizon */}
          {scenarios.length > 0 && (
            <div className="bg-card rounded-lg border border-card-border p-4 pt-[6px] pb-[6px]">
              <div className="flex flex-wrap gap-6">
                <div className="flex-1 min-w-0">
                  <label className="block text-sm font-medium mb-2 text-card-foreground">
                    Saved Scenarios
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={currentScenarioId}
                      onChange={(e) => setCurrentScenarioId(e.target.value)}
                      className="flex-1 px-3 py-2 bg-background border border-input rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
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
                          className="px-3 py-2 bg-destructive/10 text-destructive rounded-md hover-elevate active-elevate-2"
                          title="Delete scenario"
                          data-testid="button-delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                  </div>
                </div>

                {currentScenario && (
                  <div>
                    <label className="block text-sm font-medium mb-2 text-card-foreground">
                      Time Horizon
                    </label>
                    <div className="flex gap-2">
                      {[
                        { value: "immediate", label: "Immediate" },
                        { value: "fiveYear", label: "5 Years" },
                        { value: "tenYear", label: "10 Years" },
                      ].map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => setTimeframe(value as any)}
                          className={`py-2 px-4 rounded-md font-medium transition-colors whitespace-nowrap ${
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
          <div className="bg-card rounded-lg border border-card-border p-6">
            {currentScenario ? (
              <>
                <div className="mb-6">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h2
                      className="text-2xl font-semibold text-card-foreground"
                      data-testid="scenario-name"
                    >
                      {currentScenario.name}
                    </h2>
                    {currentScenario.confidenceLevel && (
                      <div className="inline-block px-2 py-1 bg-muted rounded text-xs flex-shrink-0">
                        <span className="font-medium">Confidence:</span>{" "}
                        {currentScenario.confidenceLevel}
                      </div>
                    )}
                  </div>
                  <p
                    className="text-muted-foreground"
                    data-testid="scenario-description"
                  >
                    {currentScenario.description}
                  </p>
                </div>

                {viewMode !== "main" && (
                  <button
                    onClick={() => setViewMode("main")}
                    className="mb-4 px-4 py-2 bg-primary text-primary-foreground rounded-md flex items-center gap-2 hover-elevate active-elevate-2"
                    data-testid="button-back-to-main"
                  >
                    <Home className="w-4 h-4" /> Back to Main View
                  </button>
                )}

                {/* Starburst chart with cards in absolute positioning */}
                <div className="relative min-h-[600px] mb-6">
                  {/* SVG Chart - centered */}
                  <div
                    className="absolute left-1/2 top-0 -translate-x-1/2 flex justify-center items-start"
                    data-testid="starburst-chart"
                  >
                    <svg
                      width={chartSize}
                      height={200}
                      className="overflow-visible"
                    >
                      {chartData.map((item: any, index: number) => {
                        // Patients at bottom (index 0, angle +90°) - rotated 180° from default
                        const angle =
                          (Math.PI * 2 * index) / chartData.length +
                          Math.PI / 2;
                        const centerX = chartSize / 2;
                        const centerY = chartSize / 2;

                        // Calculate line length with baseline positioning
                        // Score = 0 stays at baseline, negative moves toward center, positive moves away
                        const maxRadius = chartSize / 2 - 90;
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

                        const IconComponent =
                          item.stakeholder === "Patients"
                            ? Users
                            : item.stakeholder === "Providers"
                              ? Building2
                              : item.stakeholder === "Payers"
                                ? CreditCard
                                : item.stakeholder === "Government"
                                  ? Landmark
                                  : Package;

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
                              strokeWidth={3}
                              strokeLinecap="round"
                            />

                            {/* Circle at endpoint */}
                            <circle
                              cx={endX}
                              cy={endY}
                              r={circleRadius}
                              fill={color}
                              opacity={0.9}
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
                        cx={chartSize / 2}
                        cy={chartSize / 2}
                        r={6}
                        fill="hsl(var(--muted-foreground))"
                        opacity={0.5}
                      />
                    </svg>
                  </div>

                  {/* Cards positioned absolutely around the starburst */}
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

                    // Calculate absolute position based on starburst angle
                    // Same angle calculation as the starburst spokes
                    const angle = (Math.PI * 2 * index) / chartData.length + Math.PI / 2;
                    
                    // Position cards outside the label radius
                    // Card distance from center - further than labels
                    const cardDistance = 350; // pixels from center of starburst
                    const cardX = Math.cos(angle) * cardDistance;
                    const cardY = Math.sin(angle) * cardDistance;
                    
                    // Determine which side the card is on to anchor it properly
                    // Left side: anchor right edge, Right side: anchor left edge
                    const isLeftSide = cardX < -50;
                    const isRightSide = cardX > 50;
                    const isBottom = cardY > 50;

                    return (
                      <div
                        key={item.stakeholder}
                        className="hidden lg:block absolute border border-card-border/50 rounded-lg p-3 hover-elevate transition-shadow bg-card/30 w-[280px]"
                        style={{
                          left: isLeftSide ? 'auto' : isRightSide ? `calc(50% + ${cardX}px)` : `calc(50% + ${cardX - 140}px)`,
                          right: isLeftSide ? `calc(50% - ${cardX}px)` : 'auto',
                          top: `${200 + cardY}px`,
                          borderLeftWidth: "3px",
                          borderLeftColor: getImpactColor(item.score),
                        }}
                        data-testid={`card-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                      >
                        <div
                          className="font-semibold mb-1.5 text-sm text-card-foreground"
                          data-testid={`text-stakeholder-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                        >
                          {item.stakeholder}
                        </div>

                        {/* Power Display */}
                        <div className="mb-2">
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                            <span>Power: {getPowerLabel(item.power || 5)}</span>
                            <span className="font-medium">
                              {item.power || 5}/10
                            </span>
                          </div>
                          <div className="w-full bg-secondary/50 rounded-full h-1.5">
                            <div
                              className="bg-primary h-1.5 rounded-full transition-all"
                              style={{
                                width: `${((item.power || 5) / 10) * 100}%`,
                              }}
                              data-testid={`power-bar-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                            />
                          </div>
                        </div>

                        <div className="mb-1.5">
                          <span
                            className="inline-block px-1.5 py-0.5 rounded text-xs font-medium"
                            style={{
                              backgroundColor:
                                getImpactColor(item.score) + "20",
                              color: getImpactColor(item.score),
                            }}
                            data-testid={`score-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                          >
                            {item.score > 0 ? "+" : ""}
                            {item.score} - {getImpactLabel(item.score)}
                          </span>
                        </div>
                        <p
                          className="text-xs text-muted-foreground leading-relaxed"
                          data-testid={`justification-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                        >
                          {justification}
                        </p>
                        {viewMode === "main" && (
                          <button
                            onClick={() => handleDrillDown(stakeholderId)}
                            disabled={loadingSubStakeholder === stakeholderId}
                            className="mt-2 text-xs text-primary hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                            data-testid={`button-drill-down-${stakeholderId}`}
                          >
                            {loadingSubStakeholder === stakeholderId ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>
                                  Analyzing {item.stakeholder.toLowerCase()}{" "}
                                  sub-groups...
                                </span>
                              </>
                            ) : (
                              "View sub-categories →"
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                  
                  {/* Mobile/Tablet cards - stack below SVG */}
                  <div className="lg:hidden mt-[250px] space-y-4">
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

                      return (
                        <div
                          key={`mobile-${item.stakeholder}`}
                          className="border border-card-border/50 rounded-lg p-3 hover-elevate transition-shadow bg-card/30"
                          style={{
                            borderLeftWidth: "3px",
                            borderLeftColor: getImpactColor(item.score),
                          }}
                          data-testid={`card-stakeholder-mobile-${item.stakeholder.toLowerCase().replace(/ /g, "-")}`}
                        >
                          <div className="font-semibold mb-1.5 text-sm text-card-foreground">
                            {item.stakeholder}
                          </div>

                          <div className="mb-2">
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                              <span>Power: {getPowerLabel(item.power || 5)}</span>
                              <span className="font-medium">{item.power || 5}/10</span>
                            </div>
                            <div className="w-full bg-secondary/50 rounded-full h-1.5">
                              <div
                                className="bg-primary h-1.5 rounded-full transition-all"
                                style={{ width: `${((item.power || 5) / 10) * 100}%` }}
                              />
                            </div>
                          </div>

                          <div className="mb-1.5">
                            <span
                              className="inline-block px-1.5 py-0.5 rounded text-xs font-medium"
                              style={{
                                backgroundColor: getImpactColor(item.score) + "20",
                                color: getImpactColor(item.score),
                              }}
                            >
                              {item.score > 0 ? "+" : ""}
                              {item.score} - {getImpactLabel(item.score)}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {justification}
                          </p>
                          {viewMode === "main" && (
                            <button
                              onClick={() => handleDrillDown(stakeholderId)}
                              disabled={loadingSubStakeholder === stakeholderId}
                              className="mt-2 text-xs text-primary hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                            >
                              {loadingSubStakeholder === stakeholderId ? (
                                <>
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span>Analyzing {item.stakeholder.toLowerCase()} sub-groups...</span>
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
                </div>

                {currentScenario.insights &&
                  currentScenario.insights.length > 0 && (
                    <div className="mt-8 border-t border-card-border pt-6">
                      <h3 className="text-lg font-semibold mb-4 text-card-foreground">
                        Key Insights
                      </h3>
                      <div className="space-y-3">
                        {currentScenario.insights.map(
                          (insight: any, i: number) => (
                            <div
                              key={i}
                              className="p-4 bg-muted rounded-lg"
                              data-testid={`insight-${i}`}
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-xs font-semibold uppercase text-muted-foreground mt-1">
                                  {insight.type.replace("_", " ")}
                                </span>
                                <div className="flex-1">
                                  <p className="text-sm text-foreground">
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

                {/* Power Legend - Bottom of page */}
                <div className="mt-8 border-t border-card-border pt-6">
                  <div className="p-4 bg-muted/50 rounded-lg border border-border">
                    <div className="flex items-start gap-3">
                      <div className="text-muted-foreground">
                        <svg width="40" height="40" className="opacity-60">
                          <circle cx="20" cy="20" r="6" fill="currentColor" />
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
                          Larger dots represent stakeholders with high political
                          power who can resist policy changes or capture
                          benefits through lobbying (e.g., Hospital systems with
                          power 9-10). Smaller dots represent stakeholders with
                          weak advocacy who cannot protect their interests
                          (e.g., Individual patients with power 1-2).
                        </p>
                      </div>
                    </div>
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
        </div>
      </div>
    </div>
  );
}
