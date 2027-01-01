"use client";

import {
  Home,
  Users,
  CalendarDays,
  Trophy,
  Plus,
  ChevronLeft,
  ChevronRight,
  Menu,
  UserCog,
  Settings,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import DemoBanner from "@/components/team/DemoBanner";
import TeamSwitcher from "@/components/team/TeamSwitcher";
import TeamSelector from "@/components/TeamSelector";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useTeam } from "@/contexts/TeamContext";
import { cn } from "@/lib/cn";
import { usePermission } from "@/lib/permission-utils";

/**
 * Where the app goes, in the order people reach for it. The first five are
 * the tab bar on a phone; `also` lists the other paths that light a tab up,
 * so the three stats pages share one.
 */
const menuItems: { path: Route; label: string; icon: LucideIcon; also?: Route[] }[] = [
  { path: "/", label: "Home", icon: Home },
  { path: "/seasons", label: "Seasons", icon: Trophy },
  { path: "/matches", label: "Results", icon: CalendarDays },
  { path: "/players", label: "Squad", icon: Users },
  { path: "/ratings", label: "Stats", icon: TrendingUp, also: ["/lineups", "/web", "/compare"] },
  { path: "/team", label: "Team", icon: UserCog },
  { path: "/settings", label: "Settings", icon: Settings },
];

const TABS = menuItems.slice(0, 5);

const quickActions: { path: Route; label: string }[] = [
  { path: "/matches/create", label: "Pick the teams" },
  { path: "/players/add", label: "Add a player" },
  { path: "/seasons/create", label: "New season" },
];

/**
 * `/` is only active on an exact match — every other path starts with it, so a
 * prefix test would light up Home on every page.
 */
function isActive(pathname: string, path: string, also: string[] = []) {
  if (path === "/") return pathname === "/";
  return [path, ...also].some((p) => pathname.startsWith(p));
}

/**
 * The phone's way round the app: five tabs a thumb can reach, rather than a
 * menu behind a button. Team and Settings stay in the drawer, being visited
 * once a season.
 */
function TabBar({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {TABS.map(({ path, label, icon: Icon, also }) => {
          const active = isActive(pathname, path, also);
          return (
            <li key={path}>
              <Link
                href={path}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-ring flex flex-col items-center gap-0.5 pt-2.5 pb-2 text-[11px] font-medium transition-colors",
                  active ? "text-accent" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    active && "bg-accent/15",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const navLinkClass = (active: boolean, collapsed = false) =>
  cn(
    "flex items-center space-x-2 py-3 font-medium transition-colors hover:bg-surface-2/50 focus:outline-none",
    active
      ? "border-l-2 border-accent bg-gradient-to-r from-accent/20 to-transparent text-foreground"
      : "border-l-2 border-transparent text-muted-foreground",
    collapsed ? "justify-center px-0" : "px-4",
  );

function QuickActions({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {quickActions.map((action) => (
        <Button
          key={action.path}
          asChild
          variant="ghost"
          className="group w-full justify-start font-normal text-muted-foreground hover:bg-surface-2/50 hover:text-foreground"
        >
          <Link
            href={action.path}
            onClick={onNavigate}
            className="flex items-center space-x-2 px-4 py-2"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/10 transition-colors group-hover:bg-accent/20">
              <Plus className="h-4 w-4 text-accent" />
            </span>
            <span>{action.label}</span>
          </Link>
        </Button>
      ))}
    </>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const { currentTeam } = useTeam();
  const { canManage, hasTeam } = usePermission();

  const showActions = canManage();

  return (
    <div className="grid min-h-screen grid-cols-1 bg-background text-foreground md:grid-cols-[auto_1fr]">
      {/* Mobile drawer */}
      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent
          side="left"
          className="border-border bg-surface/95 p-0 shadow-2xl shadow-black/50 backdrop-blur-xl"
        >
          <ScrollArea className="h-screen">
            <div className="py-4">
              <div className="mb-6 px-4">
                <TeamSelector />
              </div>

              {menuItems.map(({ path, label, icon: Icon, also }) => (
                <Link
                  key={path}
                  href={path}
                  onClick={() => setIsMenuOpen(false)}
                  className={navLinkClass(isActive(pathname, path, also))}
                >
                  <Icon className="h-5 w-5" />
                  <span>{label}</span>
                </Link>
              ))}

              {currentTeam && showActions && (
                <>
                  <div className="my-4 border-t border-border" />
                  <div className="px-4 py-2">
                    <h3 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Actions
                    </h3>
                  </div>
                  <QuickActions onNavigate={() => setIsMenuOpen(false)} />
                </>
              )}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden flex-col overflow-hidden border-r border-border/70 bg-surface/95 shadow-xl shadow-black/20 backdrop-blur-md transition-all duration-300 md:flex",
          isSidebarCollapsed ? "w-16" : "w-64",
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-border/70 bg-surface/80 px-4">
          {isSidebarCollapsed ? <TeamSwitcher variant="minimal" /> : <TeamSelector />}
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground hover:bg-surface-2/70 hover:text-foreground"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="py-4">
            {menuItems.map(({ path, label, icon: Icon, also }) => (
              <Link
                key={path}
                href={path}
                className={navLinkClass(isActive(pathname, path, also), isSidebarCollapsed)}
              >
                <Icon className="h-5 w-5" />
                {!isSidebarCollapsed && <span>{label}</span>}
              </Link>
            ))}

            {hasTeam() && showActions && !isSidebarCollapsed && (
              <>
                <div className="mt-6 mb-2 px-4">
                  <div className="border-t border-border/70 pt-4">
                    <h3 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Actions
                    </h3>
                  </div>
                </div>
                <QuickActions />
              </>
            )}
          </div>
        </ScrollArea>
      </aside>

      {/* min-w-0, because a grid track is otherwise as wide as its widest
          content: one chart or nowrap row was enough to push the whole page
          past the edge of a phone. */}
      <main className="flex h-full min-w-0 flex-col bg-background pb-[calc(4rem+env(safe-area-inset-bottom))] text-foreground md:pb-0">
        {/* One bar, one row: the menu button and the team sit together with the
            same gap as everything else, rather than the button floating over
            the bar at a fixed offset. */}
        <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-surface/90 px-3 py-2 backdrop-blur-md md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <TeamSwitcher variant="minimal" />
        </div>

        <DemoBanner />

        {children}
      </main>

      <TabBar pathname={pathname} />
    </div>
  );
}
