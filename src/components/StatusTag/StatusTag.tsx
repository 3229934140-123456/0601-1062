import type { CaseStatus } from "@/types";
import { STATUS_OPTIONS } from "@/utils/constants";
import { cn } from "@/lib/utils";

interface StatusTagProps {
  status: CaseStatus;
}

export default function StatusTag({ status }: StatusTagProps) {
  const option = STATUS_OPTIONS.find((o) => o.value === status);

  if (!option) {
    return null;
  }

  return (
    <span className={cn("status-tag", option.color)}>
      {option.label}
    </span>
  );
}
