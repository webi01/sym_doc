import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandMark({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <Image
      src="/brand/symdoc-logo.png"
      alt={decorative ? "" : "SymDoc"}
      width={256}
      height={256}
      className={cn("size-8 shrink-0 rounded-lg object-contain", className)}
      unoptimized
    />
  );
}
