import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useGenerateDesign, 
  useSaveDesign, 
  useGetDesign,
  getListDesignsQueryKey,
  getGetDesignStatsQueryKey
} from "@workspace/api-client-react";
import type { DatabaseDesign } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Table as TableIcon, 
  Database, 
  Code, 
  Save, 
  Wand2, 
  Loader2, 
  KeyRound, 
  Link as LinkIcon 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Workspace() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const designId = searchParams.get("id");

  const [requirements, setRequirements] = useState("");
  const [designName, setDesignName] = useState("");
  const [currentDesign, setCurrentDesign] = useState<DatabaseDesign | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const generateMutation = useGenerateDesign();
  const saveMutation = useSaveDesign();

  // If loading an existing design
  const { data: savedDesign, isLoading: isLoadingSaved } = useGetDesign(Number(designId), {
    query: {
      enabled: !!designId,
      queryKey: ["getDesign", designId]
    }
  });

  useEffect(() => {
    if (savedDesign) {
      setCurrentDesign(savedDesign.design);
      setRequirements(savedDesign.requirements);
      setDesignName(savedDesign.name);
    }
  }, [savedDesign]);

  const handleGenerate = () => {
    if (!requirements.trim()) {
      toast({
        title: "Requirements needed",
        description: "Please describe your database requirements first.",
        variant: "destructive"
      });
      return;
    }

    generateMutation.mutate(
      { data: { requirements } },
      {
        onSuccess: (data) => {
          setCurrentDesign(data);
          toast({
            title: "Schema Generated",
            description: "Your database schema is ready to review."
          });
        },
        onError: () => {
          toast({
            title: "Generation Failed",
            description: "Could not generate the schema. Please try again.",
            variant: "destructive"
          });
        }
      }
    );
  };

  const handleSave = () => {
    if (!currentDesign) return;
    if (!designName.trim()) {
      toast({
        title: "Name required",
        description: "Please provide a name for this design before saving.",
        variant: "destructive"
      });
      return;
    }

    saveMutation.mutate(
      {
        data: {
          name: designName,
          requirements,
          design: currentDesign
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDesignsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDesignStatsQueryKey() });
          toast({
            title: "Design Saved",
            description: "Your schema has been saved successfully."
          });
        },
        onError: () => {
          toast({
            title: "Save Failed",
            description: "Could not save the design. Please try again.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Left Panel: Input */}
      <div className="w-full md:w-[400px] lg:w-[500px] border-r flex flex-col bg-card/50">
        <div className="p-6 flex-1 flex flex-col gap-4 overflow-y-auto">
          <div>
            <h2 className="text-xl font-bold tracking-tight mb-1">Requirements</h2>
            <p className="text-sm text-muted-foreground">
              Describe your domain entities, attributes, and how they relate.
            </p>
          </div>
          
          <Textarea
            placeholder="e.g. A blog system where Users can author many Posts. Posts belong to one User and can have many Comments. Tags can be associated with many Posts..."
            className="flex-1 min-h-[300px] resize-none text-base leading-relaxed p-4 font-sans focus-visible:ring-1 focus-visible:ring-primary/50"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            disabled={generateMutation.isPending || isLoadingSaved}
          />

          <Button 
            className="w-full h-12 text-base font-medium" 
            onClick={handleGenerate}
            disabled={generateMutation.isPending || isLoadingSaved || !requirements.trim()}
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating Schema...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-5 w-5" />
                Generate Schema
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Right Panel: Output */}
      <div className="flex-1 bg-background flex flex-col min-w-0 overflow-hidden">
        {isLoadingSaved ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-4" />
              <p>Loading design...</p>
            </div>
          </div>
        ) : !currentDesign ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted-foreground border-l border-border/10 bg-grid-pattern">
            <Database className="h-16 w-16 mb-4 text-border" />
            <h3 className="text-xl font-medium text-foreground mb-2">No Schema Generated</h3>
            <p className="max-w-[400px]">
              Describe your requirements and hit Generate to see the tables, relationships, and SQL commands.
            </p>
          </div>
        ) : (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="border-b bg-card p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Input 
                  placeholder="Design Name" 
                  value={designName}
                  onChange={(e) => setDesignName(e.target.value)}
                  className="w-full sm:w-64 font-medium bg-background"
                />
              </div>
              <Button 
                onClick={handleSave} 
                disabled={saveMutation.isPending || !designName.trim()}
                variant="secondary"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Design
              </Button>
            </div>

            <Tabs defaultValue="tables" className="flex-1 flex flex-col overflow-hidden">
              <div className="px-6 pt-4 border-b">
                <TabsList className="grid w-full max-w-[400px] grid-cols-3">
                  <TabsTrigger value="tables" className="flex items-center gap-2">
                    <TableIcon className="h-4 w-4" /> Tables
                  </TabsTrigger>
                  <TabsTrigger value="relationships" className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" /> Relationships
                  </TabsTrigger>
                  <TabsTrigger value="sql" className="flex items-center gap-2">
                    <Code className="h-4 w-4" /> SQL
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Tables Tab */}
              <TabsContent value="tables" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:ring-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-12">
                  {currentDesign.tables.map((table) => (
                    <Card key={table.name} className="shadow-sm border-border/50">
                      <CardHeader className="bg-card/50 border-b py-3 px-4">
                        <CardTitle className="text-base font-bold text-primary flex items-center gap-2">
                          <TableIcon className="h-4 w-4" />
                          {table.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <table className="w-full text-sm">
                          <thead className="bg-muted/50 text-muted-foreground border-b">
                            <tr>
                              <th className="text-left font-medium py-2 px-4">Name</th>
                              <th className="text-left font-medium py-2 px-4">Type</th>
                              <th className="text-left font-medium py-2 px-4">Constraints</th>
                            </tr>
                          </thead>
                          <tbody>
                            {table.columns.map((col, idx) => {
                              const isPK = table.primaryKey === col.name;
                              return (
                                <tr key={col.name} className={`border-b last:border-0 ${idx % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}>
                                  <td className="py-2.5 px-4 font-mono text-xs font-semibold flex items-center gap-1.5">
                                    {isPK && <KeyRound className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                                    {!isPK && <span className="w-3.5" />}
                                    <span className="truncate">{col.name}</span>
                                  </td>
                                  <td className="py-2.5 px-4 font-mono text-xs text-primary/80">
                                    {col.type}
                                  </td>
                                  <td className="py-2.5 px-4">
                                    <div className="flex flex-wrap gap-1">
                                      {col.constraints.map(c => (
                                        <Badge key={c} variant="outline" className="text-[10px] uppercase font-mono px-1.5 py-0 border-border/60">
                                          {c}
                                        </Badge>
                                      ))}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Relationships Tab */}
              <TabsContent value="relationships" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:ring-0 focus-visible:outline-none">
                <div className="max-w-4xl mx-auto space-y-4">
                  {currentDesign.relationships.length === 0 ? (
                    <div className="text-center p-12 text-muted-foreground border rounded-lg border-dashed">
                      No relationships defined in this schema.
                    </div>
                  ) : (
                    currentDesign.relationships.map((rel, idx) => (
                      <div key={idx} className="flex items-center bg-card border rounded-lg p-4 shadow-sm">
                        <div className="flex-1 text-right font-mono font-bold text-sm">
                          {rel.from}
                        </div>
                        <div className="px-6 flex flex-col items-center">
                          <Badge variant="secondary" className="mb-2 text-xs font-medium">
                            {rel.type}
                          </Badge>
                          <div className="h-px w-24 bg-border relative">
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                          </div>
                          <span className="text-xs text-muted-foreground mt-2 max-w-[150px] text-center truncate" title={rel.description}>
                            {rel.description}
                          </span>
                        </div>
                        <div className="flex-1 text-left font-mono font-bold text-sm">
                          {rel.to}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* SQL Tab */}
              <TabsContent value="sql" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:ring-0 focus-visible:outline-none">
                <div className="max-w-4xl mx-auto space-y-8">
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-foreground">Create Statements</h3>
                    <div className="bg-[#1e1e2e] text-[#cdd6f4] p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-border">
                      <pre><code>{currentDesign.sqlCommands.createStatements.join('\n\n')}</code></pre>
                    </div>
                  </div>

                  {currentDesign.sqlCommands.sampleQueries.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-lg font-bold text-foreground">Sample Queries</h3>
                      <div className="bg-[#1e1e2e] text-[#cdd6f4] p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-border">
                        <pre><code>{currentDesign.sqlCommands.sampleQueries.join('\n\n')}</code></pre>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}
