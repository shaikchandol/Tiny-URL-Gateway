import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Plus, Activity, Link as LinkIcon, BarChart, ArrowRight, ExternalLink, Calendar, Terminal } from "lucide-react";
import { format } from "date-fns";

import { useGetStatsSummary, useListUrls, useCreateUrl, getListUrlsQueryKey, getGetStatsSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const createUrlSchema = z.object({
  longUrl: z.string().url("Please enter a valid URL"),
  customAlias: z.string().regex(/^[a-zA-Z0-9-_]*$/, "Only letters, numbers, hyphens, and underscores allowed").optional().or(z.literal("")),
});

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCopied, setIsCopied] = useState<string | null>(null);

  const { data: stats } = useGetStatsSummary();
  const { data: recentUrls } = useListUrls({ limit: 5 });
  const createUrl = useCreateUrl();

  const form = useForm<z.infer<typeof createUrlSchema>>({
    resolver: zodResolver(createUrlSchema),
    defaultValues: {
      longUrl: "",
      customAlias: "",
    },
  });

  const onSubmit = (values: z.infer<typeof createUrlSchema>) => {
    createUrl.mutate(
      { data: { longUrl: values.longUrl, customAlias: values.customAlias || null } },
      {
        onSuccess: (newUrl) => {
          toast({ title: "URL Shortened Successfully", description: `Created ${newUrl.shortCode}` });
          form.reset();
          queryClient.invalidateQueries({ queryKey: getListUrlsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsSummaryQueryKey() });
        },
        onError: (error: any) => {
          toast({ 
            title: "Error", 
            description: error?.response?.data?.message || "Failed to shorten URL",
            variant: "destructive"
          });
        }
      }
    );
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(id);
    setTimeout(() => setIsCopied(null), 2000);
    toast({ title: "Copied to clipboard", duration: 2000 });
  };

  const constructShortUrl = (shortCode: string) => {
    return `${window.location.origin}/api/r/${shortCode}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 font-mono">Overview</h1>
        <p className="text-muted-foreground">Monitor and manage your active links and API usage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total URLs</CardTitle>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUrls || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              +{stats?.urlsCreatedToday || 0} today
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalClicks || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              +{stats?.clicksToday || 0} today
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Clicks/URL</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.avgClicksPerUrl.toFixed(1) || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all active links
            </p>
          </CardContent>
        </Card>
        <Card className="bg-primary border-primary text-primary-foreground shadow-sm relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
            <Terminal className="w-32 h-32 -mt-4 -mr-4" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 z-10 relative">
            <CardTitle className="text-sm font-medium text-primary-foreground/80">API Status</CardTitle>
          </CardHeader>
          <CardContent className="z-10 relative">
            <div className="flex items-center gap-2 text-2xl font-bold">
              <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              Healthy
            </div>
            <p className="text-xs text-primary-foreground/70 mt-1 font-mono">
              v0.1.0-stable
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 border-border shadow-sm h-fit">
          <CardHeader>
            <CardTitle>Quick Shorten</CardTitle>
            <CardDescription>Generate a new shortened URL instantly.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="longUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/very/long/path" className="font-mono text-sm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customAlias"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Alias (Optional)</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <span className="text-muted-foreground text-sm font-mono bg-muted px-3 py-2 border border-r-0 border-input rounded-l-md">
                            /r/
                          </span>
                          <Input placeholder="my-campaign" className="font-mono text-sm rounded-l-none" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full font-bold" disabled={createUrl.isPending}>
                  {createUrl.isPending ? "Shortening..." : "Generate Link"}
                  {!createUrl.isPending && <Plus className="ml-2 h-4 w-4" />}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent URLs</CardTitle>
              <CardDescription>Your most recently generated links.</CardDescription>
            </div>
            <Link href="/urls">
              <Button variant="outline" size="sm" className="hidden sm:flex">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentUrls?.urls && recentUrls.urls.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead>Short Link</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead className="text-right">Clicks</TableHead>
                      <TableHead className="w-[100px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentUrls.urls.map((url) => {
                      const fullUrl = constructShortUrl(url.shortCode);
                      return (
                        <TableRow key={url.id} className="border-border group">
                          <TableCell className="font-mono font-medium text-primary">
                            <Link href={`/urls/${url.id}`} className="hover:underline">
                              {url.shortCode}
                            </Link>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">
                            {url.longUrl}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            <Badge variant="secondary" className="font-mono font-normal">
                              {url.clickCount}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => copyToClipboard(fullUrl, url.id)}
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              {isCopied === url.id ? <Activity className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground border-2 border-dashed border-border rounded-lg">
                <LinkIcon className="mx-auto h-8 w-8 mb-2 opacity-50" />
                <p>No URLs generated yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
