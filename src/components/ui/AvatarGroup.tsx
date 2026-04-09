import { cn } from "@/lib/utils";

interface Props {
  names: string[];
  max?: number;
  size?: "sm" | "md";
}

function getInitials(name: string) {
  return name.slice(0, 1).toUpperCase();
}

const COLORS = [
  "bg-blue-500", "bg-violet-500", "bg-green-500",
  "bg-orange-500", "bg-pink-500", "bg-teal-500",
];

export function AvatarGroup({ names, max = 3, size = "sm" }: Props) {
  const visible = names.slice(0, max);
  const overflow = names.length - max;
  const sizeClass = size === "sm" ? "w-6 h-6 text-[10px]" : "w-8 h-8 text-xs";

  return (
    <div className="flex -space-x-1.5">
      {visible.map((name, i) => (
        <div
          key={name}
          title={name}
          className={cn(
            "rounded-full text-white font-medium flex items-center justify-center ring-2 ring-white",
            sizeClass,
            COLORS[i % COLORS.length]
          )}
        >
          {getInitials(name)}
        </div>
      ))}
      {overflow > 0 && (
        <div className={cn("rounded-full bg-gray-200 text-gray-600 font-medium flex items-center justify-center ring-2 ring-white", sizeClass)}>
          +{overflow}
        </div>
      )}
    </div>
  );
}
