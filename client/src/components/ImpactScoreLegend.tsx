import { HelpCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export function ImpactScoreLegend() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
          data-testid="button-impact-legend"
          aria-label="Impact score scale information"
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" data-testid="popover-impact-legend">
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold text-sm mb-2">Impact Score Scale</h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-medium">±2 =</span>
                <span className="text-muted-foreground">Existential</span>
              </div>
              <p className="text-muted-foreground pl-4 text-[11px]">
                Business model threatened or created
              </p>
              
              <div className="flex justify-between">
                <span className="font-medium">±1 =</span>
                <span className="text-muted-foreground">Material</span>
              </div>
              <p className="text-muted-foreground pl-4 text-[11px]">
                10-20% revenue/cost shift
              </p>
              
              <div className="flex justify-between">
                <span className="font-medium">±0.5 =</span>
                <span className="text-muted-foreground">Noticeable</span>
              </div>
              <p className="text-muted-foreground pl-4 text-[11px]">
                Strategic response required
              </p>
              
              <div className="flex justify-between">
                <span className="font-medium">0 =</span>
                <span className="text-muted-foreground">Minimal</span>
              </div>
              <p className="text-muted-foreground pl-4 text-[11px]">
                Operational adjustments only
              </p>
            </div>
          </div>
          
          <div className="pt-2 border-t">
            <p className="text-[11px] text-muted-foreground italic">
              Scores reflect directional impact modeling, not precise predictions.
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
