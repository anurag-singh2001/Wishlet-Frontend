import { SceneCap } from "@/features/festivals/components/SceneCap";
import { TemplateFrame } from "@/features/templates/components/TemplateFrame";
import { DEMOS } from "../lib/demos";

/** A phone standing in the snow, playing the festival's own template. */
export function PlantedPhone({ festivalId }: { festivalId: string }): React.JSX.Element | null {
  const demo = DEMOS.find((d) => d.occasion === festivalId);
  if (!demo) return null;
  return (
    <div className="relative -mb-10 h-[590px] w-[298px] flex-none rounded-[44px] bg-[#071513] p-[11px] shadow-[0_0_90px_rgba(255,199,102,0.34)]">
      <div className="absolute inset-x-[26px] top-0">
        <SceneCap variant={2} height={28} snowOnly />
      </div>
      <div className="h-full overflow-hidden rounded-[34px]">
        <TemplateFrame
          templateId={demo.id}
          recipientName={demo.recipientName}
          senderName={demo.senderName}
          message={demo.message}
          occasion={demo.occasion}
          width={276}
          title={`Example wish: ${demo.label}`}
        />
      </div>
    </div>
  );
}
