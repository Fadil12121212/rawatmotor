import { ComponentStatus } from "@/types/rawatmotor";

export function StatusBadge({ status }: { status: ComponentStatus }) {
  if (status === "Aman") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#059669]/25 bg-[#059669]/10 px-2 py-0.5 text-xs font-medium text-[#059669] dark:text-[#34D399]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#059669] dark:bg-[#34D399]" />
        Aman
      </span>
    );
  }
  if (status === "Segera Ganti") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#D97706]/30 bg-[#D97706]/10 px-2 py-0.5 text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D97706] dark:bg-[#FBBF24]" />
        Segera Ganti
      </span>
    );
  }
  if (status === "Belum dicatat") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-border-studio bg-bg-secondary px-2 py-0.5 text-xs font-medium text-text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-text-muted" />
        Belum dicatat
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E11D48]/30 bg-[#E11D48]/10 px-2 py-0.5 text-xs font-medium text-[#E11D48] dark:text-[#FB7185]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48] dark:bg-[#FB7185]" />
      Terlewat
    </span>
  );
}

export function getStatusBarColor(status: ComponentStatus): string {
  switch (status) {
    case "Aman":
      return "bg-[#059669]";
    case "Segera Ganti":
      return "bg-[#D97706]";
    case "Terlewat":
      return "bg-[#E11D48]";
    case "Belum dicatat":
      return "bg-[#71717A]/35";
  }
}

export function getStatusTextColor(status: ComponentStatus): string {
  switch (status) {
    case "Aman":
      return "text-[#059669] dark:text-[#34D399]";
    case "Segera Ganti":
      return "text-[#D97706] dark:text-[#FBBF24]";
    case "Terlewat":
      return "text-[#E11D48] dark:text-[#FB7185]";
    case "Belum dicatat":
      return "text-text-muted";
  }
}
