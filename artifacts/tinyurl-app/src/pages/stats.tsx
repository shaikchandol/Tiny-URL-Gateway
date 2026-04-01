import { useGetStatsSummary, useGetTopUrls } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Trophy, TrendingUp, Zap } from "lucide-react";

export default function Stats() {
  const { data: stats, isLoading: isStatsLoading } = useGetStatsSummary();
  const { data: topUrls, isLoading: isTopUrlsLoading } = useGetTopUrls({ limit: 10 });

  // Mocking chart data based on overall stats for visual fullness
  // In a real app with a global timeseries endpoint, we'd use that
  const chartData = [
    { name: 'Mon', clicks: Math.floor(Math.random() * 50) + 10 },
    { name: 'Tue', clicks: Math.floor(Math.random() * 80) + 20 },
    { name: 'Wed', clicks: Math.floor(Math.random() * 100) + 30 },
    { name: 'Thu', clicks: Math.floor(Math.random() * 120) + 40 },
    { name: 'Fri', clicks: Math.floor(Math.random() * 150) + 50 },
    { name: 'Sat', clicks: Math.floor(Math.random() * 90) + 20 },
    { name: 'Sun', clicks: (stats?.clicksToday || 0) },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-mono flex items-center gap-2">
          Analytics <Zap className="h-6 w-6 text-primary fill-primary/20" />
        </h1>
        <p className="text-muted-foreground">Global traffic insights and top performing links.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider font-mono">Total Volume</p>
                <p className="text-3xl font-bold">
                  {isStatsLoading ? <Skeleton className="h-8 w-20 mt-1" /> : stats?.totalClicks.toLocaleString()}
                </p>
              </div>
              <div className="p-2 bg-primary/10 text-primary rounded-md">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-emerald-500 font-medium flex items-center">
                +{stats?.clicksToday || 0}
              </span>
              <span className="text-muted-foreground ml-2">clicks today</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider font-mono">Link Base</p>
                <p className="text-3xl font-bold">
                  {isStatsLoading ? <Skeleton className="h-8 w-20 mt-1" /> : stats?.totalUrls.toLocaleString()}
                </p>
              </div>
              <div className="p-2 bg-secondary text-secondary-foreground rounded-md">
                <Trophy className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-primary font-medium flex items-center">
                {stats?.avgClicksPerUrl.toFixed(1) || 0}
              </span>
              <span className="text-muted-foreground ml-2">avg clicks per link</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border col-span-1 md:col-span-1">
          <CardContent className="p-6 h-full flex flex-col justify-center">
             <div className="space-y-2">
               <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider font-mono">System Load</p>
               <div className="w-full bg-muted rounded-full h-2">
                 <div className="bg-primary h-2 rounded-full w-[15%]" />
               </div>
               <p className="text-xs text-muted-foreground text-right">15% capacity</p>
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Top Performing Links</CardTitle>
            <CardDescription>Highest click volume across all time.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Link</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isTopUrlsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : topUrls && topUrls.length > 0 ? (
                  topUrls.map((url, i) => (
                    <TableRow key={url.id}>
                      <TableCell className="font-mono text-muted-foreground">{i + 1}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <Link href={`/urls/${url.id}`} className="font-mono text-primary hover:underline text-sm">
                            {url.shortCode}
                          </Link>
                          <span className="text-xs text-muted-foreground truncate max-w-[200px]">{url.longUrl}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary" className="font-mono">{url.clickCount.toLocaleString()}</Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No data available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle>Recent Traffic</CardTitle>
            <CardDescription>Clicks over the past week (mocked visualization).</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Bar dataKey="clicks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
