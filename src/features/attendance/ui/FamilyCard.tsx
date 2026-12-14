import Image from "next/image";
import { cn } from "@/kernel/ui/utils";
import type { FamilyDto } from "../contracts/family-dto";
import { addressLabel } from "./family-labels";

type FamilyCardProps = {
  family: Omit<FamilyDto, "gift" | "photo">;
  size?: "small" | "large";
};

export function FamilyCard({ family, size = "small" }: FamilyCardProps) {
  const isLarge = size === "large";

  return (
    <div className={cn("flex gap-5", isLarge ? "flex-col" : "items-center")}>
      {family.photoUrl ? (
        // Unoptimized: the image optimizer would keep copies of family photos in the build folder.
        <Image
          src={family.photoUrl}
          alt={`Photo of ${family.name}`}
          width={960}
          height={720}
          unoptimized
          loading={isLarge ? "eager" : "lazy"}
          className={cn(
            "aspect-4/3 rounded-2xl object-cover",
            isLarge ? "max-h-[42vh] w-full" : "w-40",
          )}
        />
      ) : null}
      <div className="min-w-0">
        <p
          className={cn(
            "text-balance font-heading leading-tight",
            isLarge ? "text-4xl" : "text-2xl",
          )}
        >
          #{family.number} {family.name}
        </p>
        {family.isShownByNameOnly ? null : (
          <p
            className={cn(
              "text-muted-foreground",
              isLarge ? "text-2xl" : "text-lg",
            )}
          >
            {addressLabel(family)}
          </p>
        )}
      </div>
    </div>
  );
}
