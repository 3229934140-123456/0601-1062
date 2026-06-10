import type { DamageType } from "@/types";
import { DAMAGE_TYPE_OPTIONS } from "@/utils/constants";
import { cn } from "@/lib/utils";

interface DamageTypeTagProps {
  type: DamageType;
}

export default function DamageTypeTag({ type }: DamageTypeTagProps) {
  const option = DAMAGE_TYPE_OPTIONS.find((o) => o.value === type);

  if (!option) {
    return null;
  }

  return (
    <span className={cn("status-tag", option.color)}>
      {option.label}
    </span>
  );
}
