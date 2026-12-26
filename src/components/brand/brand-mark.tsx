import {
  LOGO_LOCKUP_HEIGHT,
  LOGO_LOCKUP_SRC,
  LOGO_LOCKUP_WIDTH,
  LOGO_MARK_HEIGHT,
  LOGO_MARK_SRC,
  LOGO_MARK_WIDTH,
} from "@/assets/brand/logo-data";
import { cn } from "@/lib/cn";

type BrandMarkProps = {
  className?: string;
  showWordmark?: boolean;
};

/**
 * The KindCare logo, using Glenn's approved artwork (Dec 26, 2026) exactly as
 * supplied — always at its native aspect ratio, never stretched or redrawn.
 * With the wordmark, the full lockup is shown; without, the hands-and-spark
 * mark alone.
 */
export function BrandMark({ className, showWordmark = true }: BrandMarkProps) {
  if (!showWordmark) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- embedded data-URI brand artwork */}
        <img
          src={LOGO_MARK_SRC}
          width={LOGO_MARK_WIDTH}
          height={LOGO_MARK_HEIGHT}
          alt="KindCare"
          className="h-11 w-auto shrink-0"
        />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- embedded data-URI brand artwork */}
      <img
        src={LOGO_LOCKUP_SRC}
        width={LOGO_LOCKUP_WIDTH}
        height={LOGO_LOCKUP_HEIGHT}
        alt="KindCare"
        className="h-11 w-auto shrink-0"
      />
    </span>
  );
}
