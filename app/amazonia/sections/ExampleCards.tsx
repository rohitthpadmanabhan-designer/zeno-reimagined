import {
  BinocularsIcon,
  ChartBarIcon,
  PlantIcon,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";

type ExampleCard = {
  icon: Icon;
  iconBg: string;
  iconColor: string;
  title: string;
  description: string;
};

const cards: ExampleCard[] = [
  {
    icon: BinocularsIcon,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    title: "Park manager",
    description:
      "A park manager could receive an alert that mammal diversity has sharply declined in part of a protected area and investigate potential causes.",
  },
  {
    icon: PlantIcon,
    iconBg: "bg-secondary/60",
    iconColor: "text-secondary-foreground",
    title: "Indigenous community",
    description:
      "An Indigenous community restoring previously degraded forests could demonstrate that bird diversity is recovering over time.",
  },
  {
    icon: ChartBarIcon,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    title: "National environmental agency",
    description:
      "A national environmental agency could track whether biodiversity indicators are improving across protected areas and use that information to guide policy and investment.",
  },
];

export default function ExampleCards() {
  return (
    <div className="mx-auto grid max-w-[940px] grid-cols-1 gap-4 md:grid-cols-3">
      {cards.map(
        ({ icon: CardIcon, iconBg, iconColor, title, description }) => (
          <div
            key={title}
            className="rounded-[14px] border border-border bg-primary/5 px-[20px] py-[22px]"
          >
            <div className="mb-[12px] flex items-center gap-[10px]">
              <div
                className={cn(
                  "flex h-[34px] w-[34px] items-center justify-center rounded-[9px]",
                  iconBg,
                  iconColor
                )}
              >
                <CardIcon size={18} weight="regular" />
              </div>
              <p className="text-[13px] font-semibold text-foreground">
                {title}
              </p>
            </div>
            <p className="text-[15px] leading-[1.6] text-muted-foreground">
              {description}
            </p>
          </div>
        )
      )}
    </div>
  );
}
