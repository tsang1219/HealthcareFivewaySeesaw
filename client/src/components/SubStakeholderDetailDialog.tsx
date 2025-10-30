import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SUB_STAKEHOLDER_DETAILS, type SubStakeholderDetail } from "../../../shared/subStakeholderDetails";

interface SubStakeholderDetailDialogProps {
  mainStakeholder: string;
  subStakeholderKey: string;
  isOpen: boolean;
  onClose: () => void;
}

export function SubStakeholderDetailDialog({
  mainStakeholder,
  subStakeholderKey,
  isOpen,
  onClose,
}: SubStakeholderDetailDialogProps) {
  const detail: SubStakeholderDetail | undefined = 
    SUB_STAKEHOLDER_DETAILS[mainStakeholder]?.[subStakeholderKey];

  if (!detail) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid={`dialog-substakeholder-${subStakeholderKey}`}>
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{detail.name}</DialogTitle>
          <DialogDescription className="text-base italic text-foreground/80 pt-1">
            {detail.tagline}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 pt-2">
          {/* Numbers Section */}
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
              By the Numbers
            </h3>
            <p className="text-sm leading-relaxed text-foreground/90">
              {detail.numbers}
            </p>
          </div>

          {/* What They Want Section */}
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
              What They Want
            </h3>
            <p className="text-sm leading-relaxed text-foreground/90">
              {detail.want}
            </p>
          </div>

          {/* What's Stopping Them Section */}
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
              What's Stopping Them
            </h3>
            <p className="text-sm leading-relaxed text-foreground/90">
              {detail.stopping}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
