import { Link } from "wouter";
import { useGetDesignStats } from "@workspace/api-client-react";
import { ArrowRight, Database, Table, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Home() {
  const { data: stats, isLoading } = useGetDesignStats();

  return (
    <div className="flex-1 flex flex-col">
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-24 md:py-32 bg-gradient-to-b from-card to-background">
        <div className="max-w-[800px] w-full space-y-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Zap className="h-4 w-4" />
            <span>AI-Powered Schema Design</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
            Describe your domain. <br/>
            <span className="text-primary">Get a production schema.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-[600px] mx-auto leading-relaxed">
            SchemaStudio translates your plain English requirements into perfectly structured relational database schemas, complete with tables, foreign keys, constraints, and SQL.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/workspace">
              <Button size="lg" className="h-12 px-8 text-base font-medium shadow-sm w-full sm:w-auto">
                Open Workspace
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/designs">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base font-medium w-full sm:w-auto">
                View Saved Designs
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border/40 bg-card py-16">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-3 gap-8 text-center max-w-[900px] mx-auto">
            <div className="space-y-2 p-6 rounded-xl border border-border/40 bg-background/50 shadow-sm">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="text-3xl font-bold">{isLoading ? "..." : stats?.totalDesigns || 0}</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Schemas Designed</p>
            </div>
            <div className="space-y-2 p-6 rounded-xl border border-border/40 bg-background/50 shadow-sm">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <Table className="h-6 w-6" />
              </div>
              <h3 className="text-3xl font-bold">{isLoading ? "..." : stats?.totalTables || 0}</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Tables Generated</p>
            </div>
            <div className="space-y-2 p-6 rounded-xl border border-border/40 bg-background/50 shadow-sm">
              <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-3xl font-bold">Instant</h3>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Generation Time</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
