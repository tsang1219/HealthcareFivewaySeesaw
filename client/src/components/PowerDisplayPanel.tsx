import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Info, Pin } from "lucide-react";
import { useState } from "react";
import {
  POWER_DIMENSION_COLORS,
  POWER_DIMENSION_LABELS,
  POWER_DIMENSION_DESCRIPTIONS,
  calculateImpactReduction,
  getScenarioTypeBadge,
} from "../../../src/utils/powerUtils";
import type { PowerProfile } from "../../../shared/powerProfiles";

interface PowerDisplayPanelProps {
  stakeholderName: string;
  stakeholderIcon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  scenarioType?: string;
  activeDimension: keyof PowerProfile;
  powerProfile: PowerProfile;
  theoreticalImpact: number;
  actualImpact: number;
  justification: string;
  iconColor?: string;
  isPinned?: boolean;
  onPinToggle?: () => void;
}

export function PowerDisplayPanel({
  stakeholderName,
  stakeholderIcon: IconComponent,
  scenarioType,
  activeDimension,
  powerProfile,
  theoreticalImpact,
  actualImpact,
  justification,
  iconColor,
  isPinned = false,
  onPinToggle,
}: PowerDisplayPanelProps) {
  const dimensions: Array<keyof PowerProfile> = [
    "policyPower",
    "marketPower",
    "operationalPower",
    "publicPower",
  ];

  const [pinnedDimensions, setPinnedDimensions] = useState<Set<keyof PowerProfile>>(new Set());

  const impactReduction = calculateImpactReduction(theoreticalImpact, actualImpact);

  const togglePin = (dimension: keyof PowerProfile) => {
    setPinnedDimensions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dimension)) {
        newSet.delete(dimension);
      } else {
        newSet.add(dimension);
      }
      return newSet;
    });
  };

  return (
    <div className="p-4 space-y-3 max-w-sm" data-testid="power-display-panel">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2 border-b">
        <IconComponent
          className="w-5 h-5"
          style={{ color: iconColor }}
        />
        <h3 className="font-semibold text-sm flex-1" data-testid="panel-stakeholder-name">
          {stakeholderName}
        </h3>
        {onPinToggle && (
          <Button
            variant={isPinned ? "default" : "ghost"}
            size="sm"
            className="h-6 w-6 p-0"
            onClick={onPinToggle}
            title={isPinned ? "Unpin (panel will follow cursor)" : "Pin in place"}
          >
            <Pin className={`w-3 h-3 ${isPinned ? 'fill-current' : ''}`} />
          </Button>
        )}
        <Badge variant="outline" className="text-xs" data-testid="panel-scenario-badge">
          {getScenarioTypeBadge(scenarioType)}
        </Badge>
      </div>

      {/* Power Dimensions */}
      <div className="space-y-2">
        <div className="flex items-center gap-1 mb-1">
          <span className="text-xs font-medium text-muted-foreground">Power Dimensions</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-3 h-3 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <p className="text-xs">
                The highlighted dimension is active for this scenario type. It determines how power affects impact.
              </p>
            </TooltipContent>
          </Tooltip>
        </div>

        {dimensions.map((dimension) => {
          const isActive = dimension === activeDimension;
          const value = powerProfile[dimension];
          const color = POWER_DIMENSION_COLORS[dimension];
          const label = POWER_DIMENSION_LABELS[dimension];
          const description = POWER_DIMENSION_DESCRIPTIONS[dimension];

          return (
            <div
              key={dimension}
              className={`space-y-1 ${isActive ? "" : "opacity-50"}`}
              data-testid={`power-dimension-${dimension}`}
            >
              <div className="flex items-center justify-between">
                <Popover open={pinnedDimensions.has(dimension) ? true : undefined}>
                  <PopoverTrigger asChild>
                    <div className="flex items-center gap-1 cursor-pointer">
                      <span
                        className={`text-xs ${isActive ? "font-semibold" : "font-normal"}`}
                        style={isActive ? { color } : {}}
                      >
                        {label}
                      </span>
                      {isActive && (
                        <Info className="w-3 h-3 cursor-help" style={{ color }} />
                      )}
                    </div>
                  </PopoverTrigger>
                  <PopoverContent side="right" className="max-w-xs w-64">
                    <div className="space-y-2">
                      <p className="text-xs">{description}</p>
                      <div className="flex justify-end">
                        <Button
                          variant={pinnedDimensions.has(dimension) ? "default" : "ghost"}
                          size="sm"
                          className="h-6 text-xs gap-1"
                          onClick={() => togglePin(dimension)}
                        >
                          <Pin className="w-3 h-3" />
                          {pinnedDimensions.has(dimension) ? "Pinned" : "Pin"}
                        </Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                <span className={`text-xs ${isActive ? "font-bold" : ""}`}>
                  {Math.round(value)}/10
                </span>
              </div>
              <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(value / 10) * 100}%`,
                    backgroundColor: isActive ? color : "hsl(var(--muted-foreground) / 0.3)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Impact Comparison */}
      <div className="pt-2 border-t space-y-2">
        <h4 className="text-xs font-semibold text-muted-foreground">Impact Comparison</h4>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Theoretical</p>
            <p
              className="text-lg font-bold"
              data-testid="panel-theoretical-impact"
              style={{
                color:
                  theoreticalImpact > 0
                    ? "hsl(142, 71%, 45%)"
                    : theoreticalImpact < 0
                      ? "hsl(0, 84%, 60%)"
                      : "inherit",
              }}
            >
              {Math.round(theoreticalImpact) > 0 ? "+" : ""}
              {Math.round(theoreticalImpact)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Actual</p>
            <p
              className="text-lg font-bold"
              data-testid="panel-actual-impact"
              style={{
                color:
                  actualImpact > 0
                    ? "hsl(142, 71%, 45%)"
                    : actualImpact < 0
                      ? "hsl(0, 84%, 60%)"
                      : "inherit",
              }}
            >
              {Math.round(actualImpact) > 0 ? "+" : ""}
              {Math.round(actualImpact)}
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground italic" data-testid="panel-impact-explanation">
          {POWER_DIMENSION_LABELS[activeDimension]} {impactReduction}
        </p>
      </div>

      {/* Justification */}
      <div className="pt-2 border-t">
        <h4 className="text-xs font-semibold text-muted-foreground mb-1">Analysis</h4>
        <p className="text-xs leading-relaxed" data-testid="panel-justification">
          {justification}
        </p>
      </div>
    </div>
  );
}
