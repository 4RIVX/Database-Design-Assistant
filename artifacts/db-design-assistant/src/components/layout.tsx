import { Link } from "wouter";
import { Database, PlusSquare, LayoutDashboard } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="border-b border-border/40 bg-card">
        <div className="container mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group text-primary">
            <Database className="h-5 w-5" />
            <span className="font-semibold tracking-tight">SchemaStudio</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/workspace" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
              <PlusSquare className="h-4 w-4" />
              <span>Workspace</span>
            </Link>
            <Link href="/designs" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span>Saved Designs</span>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
