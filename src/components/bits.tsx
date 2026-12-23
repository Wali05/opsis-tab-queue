import {
  AudioLines, CalendarDays, GitBranch, Hash, Mail, MessageCircle, SquareKanban, SquareTerminal, Table2,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { AppId } from "../types";

const ICONS: Record<AppId, LucideIcon> = {
  gmail: Mail, calendar: CalendarDays, slack: Hash, linear: SquareKanban, github: GitBranch,
  claude: SquareTerminal, whatsapp: MessageCircle, sheets: Table2, calls: AudioLines,
};

export function AppIcon({ app, size = 16 }: { app: AppId; size?: number }) {
  const Icon = ICONS[app];
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" className="app-icon" />;
}

export function Key({ children }: { children: ReactNode }) {
  return <kbd className="key">{children}</kbd>;
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" onClick={onChange}>
      <span />
    </button>
  );
}
