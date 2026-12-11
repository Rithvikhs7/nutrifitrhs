import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import {
  Apple,
  BookOpen,
  CalendarDays,
  ChefHat,
  Dumbbell,
  Home,
  LogOut,
  MoreHorizontal,
  PersonStanding,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/exercises", label: "Exercise library", icon: BookOpen },
  { to: "/anatomy", label: "Muscle atlas", icon: PersonStanding },
  { to: "/schedule", label: "Weekly schedule", icon: CalendarDays },
  { to: "/nutrition", label: "Nutrition", icon: Apple },
  { to: "/meal-plan", label: "Meal plan", icon: ChefHat },
  { to: "/review", label: "Weekly review", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: User },
];

const MOBILE_NAV = NAV.slice(0, 5);
const MOBILE_MORE = NAV.slice(5);

function Wordmark({ size = "lg" }) {
  return (
    <Link to="/" className="flex items-center gap-3">
      <span
        className={cn(
          "flex items-center justify-center rounded-[14px] bg-gold text-ink shadow-[0_10px_24px_-12px_rgba(242,181,49,0.9)]",
          size === "lg" ? "h-11 w-11" : "h-9 w-9",
        )}
      >
        <Dumbbell className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} strokeWidth={2.4} />
      </span>
      <span
        className={cn(
          "font-display font-extrabold leading-none tracking-[-0.03em] text-white",
          size === "lg" ? "text-[34px]" : "text-[26px]",
        )}
      >
        Nutri<span className="text-gold">Fit</span>
      </span>
    </Link>
  );
}

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [moreOpen, setMoreOpen] = useState(false);

  const initials = (user?.full_name || user?.email || "N")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="royal-panel fixed bottom-4 left-4 top-4 z-40 hidden w-[296px] flex-col rounded-[32px] px-5 py-7 lg:flex">
        <div className="px-2">
          <Wordmark />
        </div>

        <nav className="mt-9 flex flex-1 flex-col gap-1.5">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = isActive(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "group flex h-14 items-center gap-3.5 rounded-[18px] px-4 font-heading text-[17px] font-semibold transition",
                  active
                    ? "bg-white text-primary shadow-[0_12px_26px_-14px_rgba(20,10,70,0.55)]"
                    : "text-[#D9D3FF] hover:bg-white/12 hover:text-white",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{n.label}</span>
                {active ? <span className="ml-auto h-2 w-2 rounded-full bg-gold" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 rounded-[22px] bg-white/12 p-3.5 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold font-heading text-[15px] font-bold text-ink">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-[16px] font-bold text-white">
                {user?.full_name || "Athlete"}
              </p>
              <p className="truncate text-[14px] text-[#D9D3FF]">{user?.email || "Signed in"}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => logout()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-[14px] border border-white/25 py-2 font-heading text-[15px] font-semibold text-white/90 transition hover:bg-white/15"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top line */}
      <div className="flex items-center justify-between px-5 pt-5 lg:hidden">
        <div className="rounded-[22px] royal-panel px-4 py-3">
          <Wordmark size="sm" />
        </div>
        <button
          type="button"
          onClick={() => logout()}
          aria-label="Sign out"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white/80 text-ink"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      <div className="lg:pl-[328px]">
        <main className="px-5 pb-32 pt-5 lg:px-12 lg:pb-16 lg:pt-10">{children}</main>
      </div>

      {/* Mobile bottom bar */}
      <nav className="fixed bottom-3 left-3 right-3 z-40 flex items-center justify-between rounded-[26px] border border-white/70 bg-white/85 px-2 py-2 shadow-[0_20px_40px_-20px_rgba(58,36,160,0.5)] backdrop-blur-xl lg:hidden">
        {MOBILE_NAV.map((n) => {
          const Icon = n.icon;
          const active = isActive(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 rounded-[18px] py-2 transition",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={1.9} />
              <span className="font-heading text-[11px] font-semibold">{n.label.split(" ")[0]}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 flex-col items-center gap-1 rounded-[18px] py-2 text-muted-foreground"
        >
          <MoreHorizontal className="h-5 w-5" strokeWidth={1.9} />
          <span className="font-heading text-[11px] font-semibold">More</span>
        </button>
      </nav>

      {moreOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setMoreOpen(false)}
          />
          <div className="glass-card absolute inset-x-4 bottom-4 rounded-[28px] p-5">
            <div className="flex items-center justify-between">
              <p className="section-title text-[22px]">More</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {MOBILE_MORE.map((n) => {
                const Icon = n.icon;
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-[16px] px-4 py-3 font-heading text-[16px] font-semibold",
                      isActive(n.to) ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
                    )}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.9} /> {n.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => logout()}
                className="flex w-full items-center gap-3 rounded-[16px] bg-secondary px-4 py-3 font-heading text-[16px] font-semibold text-primary"
              >
                <LogOut className="h-5 w-5" /> Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}