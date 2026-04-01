import { useState } from "react";
import { useParams, Link } from "wouter";
import { format, parseISO } from "date-fns";
import { ArrowLeft, ExternalLink, Calendar, Link as LinkIcon, Copy, Clock, Globe, Edit, Trash2, CheckCircle2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useGetUrl, useGetUrlClicks, useUpdateUrl, useDeleteUrl, useResolveShortCode, getGetUrlQueryKey, getListUrlsQueryKey, getGetStatsSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const updateUrlSchema = z.object({
  longUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
});

export default function UrlDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [days, setDays] = useState("30");
  const [isEditOpen, setIsEditOpen] = useState(false);

  const { data: url, isLoading: isUrlLoading, error: urlError } = useGetUrl(id || "", { query: { enabled: !!id } });
  const { data: clicksData, isLoading: isClicksLoading } = useGetUrlClicks(id || "", { days: parseInt(days) }, { query: { enabled: !!id } });
  
  // Resolve test
  const { data: resolveData, isSuccess: isResolved } = useResolveShortCode(url?.shortCode || "", { query: { enabled: !!url?.shortCode } });

  const updateUrl = useUpdateUrl();
  const deleteUrl = useDeleteUrl();

  const form = useForm<z.infer<typeof updateUrlSchema>>({
    resolver: zodResolver(updateUrlSchema),
    defaultValues: {
      longUrl: "",
    },
  });

  // Init form
  useState(() => {
    if (url) {
      form.setValue("longUrl", url.longUrl);
    }
  });

  const onUpdate = (values: z.infer<typeof updateUrlSchema>) => {
    if (!id) return;
    updateUrl.mutate(
      { id, data: { longUrl: values.longUrl || null } },
      {
        onSuccess: (data) => {
          toast({ title: "URL Updated Successfully" });
          setIsEditOpen(false);
          queryClient.setQueryData(getGetUrlQueryKey(id), data);
        },
        onError: () => {
          toast({ title: "Error updating URL", variant: "destructive" });
        }
      }
    );
  };

  const handleDelete = () => {
    if (!id) return;
    deleteUrl.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "URL Deleted" });
        queryClient.invalidateQueries({ queryKey: getListUrlsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsSummaryQueryKey() });
        window.location.href = "/urls";
      },
      onError: () => {
        toast({ title: "Error deleting URL", variant: "destructive" });
      }
    });
  };

  const copyToClipboard = () => {
    if (!url) return;
    const fullUrl = `${window.location.origin}/api/r/${url.shortCode}`;
    navigator.clipboard.writeText(fullUrl);
    toast({ title: "Copied to clipboard" });
  };

  if (urlError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <h2 className="text-xl font-mono text-destructive">URL Not Found</h2>
        <Link href="/urls">
          <Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" /> Back to URLs</Button>
        </Link>
      </div>
    );
  }

  const chartData = clicksData?.data.map(d => ({
    date: format(parseISO(d.date), 'MMM dd'),
    clicks: d.clicks
  })) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/urls">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight font-mono">
                {isUrlLoading ? <Skeleton className="h-8 w-32" /> : url?.shortCode}
              </h1>
              {url?.customAlias && <Badge variant="secondary">Custom Alias</Badge>}
            </div>
            <p className="text-muted-foreground text-sm mt-1">Analytics and metadata</p>
          </div>
        </div>

        {!isUrlLoading && url && (
          <div className="flex items-center gap-2">
            <Dialog open={isEditOpen} onOpenChange={(open) => {
              setIsEditOpen(open);
              if (open) form.setValue("longUrl", url.longUrl);
            }}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" /> Edit
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit URL Destination</DialogTitle>
                  <DialogDescription>Update where this short link points to.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onUpdate)} className="space-y-4 mt-4">
                    <FormField
                      control={form.control}
                      name="longUrl"
                      render={({ field }) => (
                         <FormItem>
                           <FormLabel>Destination URL</FormLabel>
                           <FormControl>
                             <Input placeholder="https://..." {...field} />
                           </FormControl>
                           <FormMessage />
                         </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                      <Button type="submit" disabled={updateUrl.isPending}>
                        {updateUrl.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this URL?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete the short link <strong>{url.shortCode}</strong>.
                    Any traffic will immediately 404.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    {deleteUrl.isPending ? "Deleting..." : "Delete Permanently"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Traffic Overview</CardTitle>
              <CardDescription>Click activity over time</CardDescription>
            </div>
            <Select value={days} onValueChange={setDays}>
              <SelectTrigger className="w-[120px] h-8 text-xs font-mono">
                <SelectValue placeholder="Last 30 days" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {isClicksLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : chartData.length > 0 ? (
              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      allowDecimals={false}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="clicks" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorClicks)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground flex-col border border-dashed border-border rounded-lg">
                <Activity className="h-8 w-8 mb-2 opacity-20" />
                <p>No click data available for this period.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isUrlLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Short Link</label>
                    <div className="flex items-center gap-2 bg-muted/50 p-2 rounded-md border border-border">
                      <LinkIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-mono text-sm truncate flex-1">{window.location.host}/api/r/{url?.shortCode}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={copyToClipboard}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Destination</label>
                    <div className="flex items-center gap-2 bg-muted/50 p-2 rounded-md border border-border group">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-mono text-sm truncate flex-1" title={url?.longUrl}>{url?.longUrl}</span>
                      <a href={url?.longUrl} target="_blank" rel="noreferrer" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Created</label>
                      <div className="text-sm font-medium mt-1">
                        {url && format(new Date(url.createdAt), 'MMM d, yyyy')}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Expires</label>
                      <div className="text-sm font-medium mt-1">
                        {url?.expiresAt ? format(new Date(url.expiresAt), 'MMM d, yyyy') : 'Never'}
                      </div>
                    </div>
                  </div>
                  
                  {isResolved && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <div className="flex items-center text-xs text-emerald-500 gap-1.5 font-mono">
                        <CheckCircle2 className="h-3 w-3" /> Link resolving successfully
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20 shadow-sm relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none scale-150 origin-top-right">
              <Activity className="w-32 h-32" />
            </div>
            <CardContent className="p-6 relative z-10 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider font-mono">Total Clicks</p>
                <div className="text-5xl font-bold font-mono tracking-tight text-primary">
                  {isUrlLoading ? <Skeleton className="h-12 w-16" /> : url?.clickCount?.toLocaleString()}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
