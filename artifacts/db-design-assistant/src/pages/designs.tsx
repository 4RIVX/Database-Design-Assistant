import { useState } from "react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useListDesigns, useDeleteDesign, getListDesignsQueryKey, getGetDesignStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Database, Trash2, ArrowRight, Table2, Link as LinkIcon, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export function Designs() {
  const { data: designs, isLoading } = useListDesigns();
  const deleteDesign = useDeleteDesign();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredDesigns = designs?.filter((d) =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: number) => {
    deleteDesign.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDesignsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDesignStatsQueryKey() });
          toast({
            title: "Design deleted",
            description: "The database design has been removed.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to delete the design. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div className="flex-1 flex flex-col max-w-[1200px] w-full mx-auto p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Saved Designs</h1>
          <p className="text-muted-foreground mt-1">Manage and review your generated database schemas.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search designs..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Link href="/workspace">
            <Button>New Design</Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="flex flex-col h-[200px]">
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredDesigns?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border rounded-xl bg-card/50 border-dashed">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
            <Database className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No designs found</h3>
          <p className="text-muted-foreground max-w-[400px] mb-6">
            {searchTerm ? "No designs match your search criteria." : "You haven't saved any database designs yet. Head over to the workspace to create your first one."}
          </p>
          {searchTerm ? (
            <Button variant="outline" onClick={() => setSearchTerm("")}>Clear Search</Button>
          ) : (
            <Link href="/workspace">
              <Button>Create Design</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDesigns?.map((design) => (
            <Card key={design.id} className="flex flex-col hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-2">
                  <CardTitle className="text-lg line-clamp-1" title={design.name}>
                    {design.name}
                  </CardTitle>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive -mt-1 -mr-2">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Design</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{design.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(design.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <CardDescription className="text-xs">
                  {format(new Date(design.createdAt), "MMM d, yyyy")}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Table2 className="h-4 w-4" />
                    <span>{design.design.tables.length} Tables</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <LinkIcon className="h-4 w-4" />
                    <span>{design.design.relationships.length} Relations</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-3 border-t">
                {/* 
                  We'll use a local state mechanism in the workspace to view it. 
                  For now we could link to workspace with an ID, but the router doesn't have an ID route.
                  Let's just pass it via location state or we can add a route.
                  Wait, the requirements didn't specify a detailed view page separate from workspace,
                  but said "Clicking a design shows its full schema."
                  I will add a `?id=X` query param to the workspace page to load it.
                */}
                <Link href={`/workspace?id=${design.id}`} className="w-full">
                  <Button variant="secondary" className="w-full justify-between group">
                    View Schema
                    <ArrowRight className="h-4 w-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
