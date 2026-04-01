import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Link as LinkIcon, BarChart3, List, Home, Terminal, Github } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/urls", label: "All URLs", icon: List },
    { href: "/stats", label: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="flex min-h-screen w-full bg-background flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card/50 flex-shrink-0 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 text-primary">
            <Terminal className="h-6 w-6" />
            <span className="font-mono font-bold tracking-tight text-lg text-foreground">TinyURL<span className="text-primary">.dev</span></span>
          </div>
        </div>
        <div className="flex-1 py-6 px-4 space-y-1">
          <div className="mb-4 px-2 text-xs font-mono text-muted-foreground uppercase tracking-wider">Navigation</div>
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className="block">
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </div>
        <div className="p-4 border-t border-border text-xs text-muted-foreground font-mono">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            API Systems Operational
          </div>
          <div>v0.1.0 • Stable</div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden h-16 border-b border-border bg-card flex items-center justify-between px-4">
        <div className="flex items-center gap-2 text-primary">
          <Terminal className="h-5 w-5" />
          <span className="font-mono font-bold text-foreground">TinyURL<span className="text-primary">.dev</span></span>
        </div>
        <nav className="flex items-center gap-4">
          {navItems.map((item) => {
             const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
             return (
               <Link key={item.href} href={item.href}>
                 <div className={cn("p-2 rounded-md", isActive ? "text-primary bg-primary/10" : "text-muted-foreground")}>
                   <item.icon className="h-5 w-5" />
                 </div>
               </Link>
             )
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
