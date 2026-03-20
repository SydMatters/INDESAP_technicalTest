import { BRAND_NAME } from "@/lib/constants";

export function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-primary">Control de jornada</p>
        <h1 className="text-xl font-bold tracking-tight">{BRAND_NAME}</h1>
      </div>
    </div>
  );
}
