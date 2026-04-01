import React, { useState } from "react";

type ServiceBoxProps = {
  title: string;
  subtitle?: string;
  items?: string[];
  color: string;
  borderColor: string;
  icon?: string;
  badge?: string;
};

function ServiceBox({ title, subtitle, items, color, borderColor, icon, badge }: ServiceBoxProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative rounded-xl border-2 p-4 transition-all duration-300 ${color} ${borderColor} ${hovered ? "shadow-2xl scale-[1.02]" : "shadow-md"}`}
      style={{ minWidth: 180, cursor: "default" }}
    >
      {badge && (
        <span className="absolute -top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-600 text-white">
          {badge}
        </span>
      )}
      <div className="flex items-center gap-2 mb-1">
        {icon && <span className="text-xl">{icon}</span>}
        <span className="font-bold text-sm text-gray-100">{title}</span>
      </div>
      {subtitle && <p className="text-[11px] text-gray-400 mb-2">{subtitle}</p>}
      {items && (
        <ul className="space-y-1">
          {items.map((item, i) => (
            <li key={i} className="text-[11px] text-gray-300 flex items-start gap-1">
              <span className="text-indigo-400 mt-0.5">▸</span>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Arrow({ label, dir = "down", color = "#6366f1" }: { label?: string; dir?: "down" | "right" | "left" | "up"; color?: string }) {
  const isVertical = dir === "down" || dir === "up";
  return (
    <div className={`flex ${isVertical ? "flex-col" : "flex-row"} items-center justify-center gap-1`}>
      {dir === "right" && <div className="h-px bg-indigo-400 flex-1 min-w-[24px]" />}
      {dir === "up" && <div className="text-indigo-400 text-xs">▲</div>}
      {label && <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap px-1">{label}</span>}
      {dir === "down" && (
        <div className="flex flex-col items-center">
          <div className="w-px h-4 bg-indigo-400" />
          <div className="text-indigo-400 text-xs">▼</div>
        </div>
      )}
      {dir === "right" && (
        <div className="text-indigo-400 text-xs">▶</div>
      )}
      {dir === "left" && (
        <>
          <div className="text-indigo-400 text-xs">◀</div>
          <div className="h-px bg-indigo-400 flex-1 min-w-[24px]" />
        </>
      )}
    </div>
  );
}

function Section({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-gray-700 p-5 bg-gray-800/40 ${className}`}>
      <div className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-4 border-b border-gray-700 pb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function PatternCard({ title, pattern, desc, dotnet }: { title: string; pattern: string; desc: string; dotnet: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`rounded-xl border border-gray-700 p-4 bg-gray-800 transition-all duration-200 ${hovered ? "border-indigo-500 shadow-lg shadow-indigo-900/30" : ""}`}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-base">{pattern}</span>
        <span className="font-bold text-sm text-gray-100">{title}</span>
      </div>
      <p className="text-[11px] text-gray-400 mb-2">{desc}</p>
      <div className="text-[10px] text-indigo-300 font-mono bg-gray-900/60 rounded px-2 py-1">{dotnet}</div>
    </div>
  );
}

function FlowStep({ step, label, tech, color }: { step: number; label: string; tech: string; color: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className={`rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shrink-0 ${color}`}>
        {step}
      </div>
      <div>
        <p className="text-[12px] font-semibold text-gray-100">{label}</p>
        <p className="text-[10px] text-gray-400">{tech}</p>
      </div>
    </div>
  );
}

export function ArchitectureDiagram() {
  const [activeTab, setActiveTab] = useState<"hld" | "lld" | "flow" | "patterns">("hld");

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900/80 via-gray-900 to-purple-900/80 border-b border-indigo-900 px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl">🔗</span>
            <h1 className="text-2xl font-black text-white tracking-tight">TinyURL Microservices Architecture</h1>
            <span className="ml-2 text-xs bg-indigo-700 text-indigo-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">ASP.NET Core · .NET 9 · C#</span>
          </div>
          <p className="text-gray-400 text-sm max-w-3xl">
            Enterprise-grade URL shortener built on Microsoft technologies — API Gateway, CQRS, distributed caching, event-driven persistence, and full observability via Azure Monitor.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-800 bg-gray-900 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-8 flex gap-0">
          {[
            { id: "hld" as const, label: "High-Level Architecture" },
            { id: "lld" as const, label: "Low-Level Design" },
            { id: "flow" as const, label: "Request Flow" },
            { id: "patterns" as const, label: "Design Patterns" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === tab.id ? "border-indigo-500 text-indigo-300" : "border-transparent text-gray-500 hover:text-gray-300"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8">

        {/* === HIGH-LEVEL ARCHITECTURE === */}
        {activeTab === "hld" && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold text-white mb-1">High-Level Architecture — Microsoft Technology Stack</h2>
              <p className="text-gray-400 text-sm">Each service is independently deployable, containerized via Docker, and orchestrated by Azure Kubernetes Service (AKS)</p>
            </div>

            {/* Client Layer */}
            <Section title="👤  Client Layer">
              <div className="flex flex-wrap gap-4 justify-center">
                <ServiceBox title="API Clients" subtitle="External consumers" items={["3rd-party API clients", "Web browsers", "Mobile apps", "Partner systems"]} color="bg-gray-800" borderColor="border-gray-600" icon="💻" />
                <ServiceBox title="SDK / API Keys" subtitle="Client authentication" items={["API key issued per client", "Rate limit tier assigned", "Scoped to shorten + redirect", "Revocable at any time"]} color="bg-gray-800" borderColor="border-gray-600" icon="🔑" />
              </div>
            </Section>

            <Arrow dir="down" label="HTTPS / TLS 1.3" />

            {/* API Gateway */}
            <Section title="🌐  API Gateway — Azure API Management (APIM)">
              <div className="flex flex-wrap gap-4 justify-center">
                <ServiceBox title="APIM Gateway" subtitle="Azure API Management" items={["TLS termination", "API key validation", "Rate limiting (per-key)", "IP allowlisting / geo-blocking", "Request throttling", "Developer portal"]} color="bg-blue-900/40" borderColor="border-blue-700" icon="🛡️" badge="Entry Point" />
                <ServiceBox title="Load Balancer" subtitle="Azure Application Gateway" items={["Layer-7 load balancing", "WAF (Web App Firewall)", "SSL offloading", "Session affinity (optional)", "Health probe routing"]} color="bg-blue-900/40" borderColor="border-blue-700" icon="⚖️" />
                <ServiceBox title="Azure CDN" subtitle="Global edge caching" items={["Cache redirect responses at edge", "300+ global PoPs", "Sub-10ms latency for hot URLs", "Cache-Control headers honored", "Purge API for invalidation"]} color="bg-blue-900/40" borderColor="border-blue-700" icon="🌍" />
              </div>
            </Section>

            <Arrow dir="down" label="Internal VNet / Service Mesh (Dapr)" />

            {/* Microservices */}
            <Section title="⚙️  Microservices Layer — ASP.NET Core Web API (.NET 9)">
              <div className="flex flex-wrap gap-5 justify-center">
                <ServiceBox title="URL Shortener Service" subtitle="Shorten & manage URLs" items={["POST /api/shorten", "GET /api/urls/{id}", "DELETE /api/urls/{id}", "Custom alias support", "TTL / expiry support", "Batch shorten endpoint"]} color="bg-purple-900/40" borderColor="border-purple-600" icon="✂️" badge="Core" />
                <ServiceBox title="Redirect Service" subtitle="High-throughput redirect" items={["GET /{tinyCode} → 301/302", "Read from Redis cache first", "Fallback to DB on cache miss", "Increment click counter (async)", "Domain-level custom mapping"]} color="bg-purple-900/40" borderColor="border-purple-600" icon="↪️" badge="Critical Path" />
                <ServiceBox title="Analytics Service" subtitle="Click tracking & reporting" items={["Consumes events from Service Bus", "Geo-IP lookup (MaxMind)", "Device / browser detection", "Aggregated stats API", "Time-series write to Cosmos DB"]} color="bg-purple-900/40" borderColor="border-purple-600" icon="📊" />
                <ServiceBox title="Auth Service" subtitle="Identity & access" items={["Replit Auth / Azure AD B2C", "JWT / OAuth 2.0 tokens", "API key management", "RBAC enforcement", "Token introspection endpoint"]} color="bg-purple-900/40" borderColor="border-purple-600" icon="🔐" />
                <ServiceBox title="Admin Service" subtitle="Back-office management" items={["Bulk URL management", "Abuse detection & flagging", "Safebrowsing API integration", "Domain blacklist management", "Reports & audit log"]} color="bg-purple-900/40" borderColor="border-purple-600" icon="🛠️" />
              </div>
            </Section>

            <Arrow dir="down" label="Events (Azure Service Bus)" />

            {/* Messaging */}
            <Section title="📨  Messaging / Event Bus — Azure Service Bus + Event Grid">
              <div className="flex flex-wrap gap-4 justify-center">
                <ServiceBox title="Azure Service Bus" subtitle="Reliable async messaging" items={["url.created topic", "url.clicked topic", "url.expired topic", "Dead-letter queue for failures", "At-least-once delivery"]} color="bg-yellow-900/30" borderColor="border-yellow-700" icon="📨" />
                <ServiceBox title="Azure Event Grid" subtitle="Event routing" items={["Fan-out to Analytics Service", "Webhook subscriptions", "Retry with exponential backoff", "Custom event schemas"]} color="bg-yellow-900/30" borderColor="border-yellow-700" icon="🔀" />
                <ServiceBox title="Background Workers" subtitle=".NET Worker Services" items={["Expiry cleanup worker", "Click aggregation worker", "Cache warm-up worker", "Hosted as AKS CronJobs"]} color="bg-yellow-900/30" borderColor="border-yellow-700" icon="⏰" />
              </div>
            </Section>

            <Arrow dir="down" label="Reads / Writes" />

            {/* Data Layer */}
            <Section title="🗄️  Data & Cache Layer — Azure Managed Services">
              <div className="flex flex-wrap gap-5 justify-center">
                <ServiceBox title="Azure Cache for Redis" subtitle="Distributed cache (L1)" items={["Short code → Long URL map", "TTL aligned to URL expiry", "Cache-aside pattern", "10M+ ops/sec throughput", "6ms avg lookup latency"]} color="bg-green-900/30" borderColor="border-green-700" icon="⚡" badge="L1 Cache" />
                <ServiceBox title="Azure SQL Database" subtitle="Relational store (URLs)" items={["urls table (primary)", "custom_domains table", "api_keys table", "Geo-replicated (read replicas)", "Row-level security"]} color="bg-green-900/30" borderColor="border-green-700" icon="🛢️" badge="Primary DB" />
                <ServiceBox title="Azure Cosmos DB" subtitle="Click analytics (NoSQL)" items={["Click events (time-series)", "Multi-region write", "RU-based autoscale", "Change feed for real-time", "SQL query API"]} color="bg-green-900/30" borderColor="border-green-700" icon="🌐" />
                <ServiceBox title="Azure Blob Storage" subtitle="Export & audit" items={["Bulk export CSV/Parquet", "Audit log archival", "Analytics snapshots", "CDN origin for static assets"]} color="bg-green-900/30" borderColor="border-green-700" icon="📁" />
              </div>
            </Section>

            <Arrow dir="down" label="Telemetry / Traces / Metrics" />

            {/* Observability */}
            <Section title="🔭  Observability — Azure Monitor + Application Insights">
              <div className="flex flex-wrap gap-4 justify-center">
                <ServiceBox title="Application Insights" subtitle="APM & distributed tracing" items={["End-to-end request tracing", "Dependency tracking", "Custom metrics (KPIs)", "Live Metrics stream", "Smart Alerts"]} color="bg-orange-900/30" borderColor="border-orange-700" icon="📈" />
                <ServiceBox title="Azure Monitor" subtitle="Infrastructure metrics" items={["AKS node / pod metrics", "Redis hit-rate dashboards", "SQL DTU utilization", "Alert rules + Action Groups"]} color="bg-orange-900/30" borderColor="border-orange-700" icon="📉" />
                <ServiceBox title="Azure Log Analytics" subtitle="Centralized logging" items={["Structured JSON logs (Serilog)", "Kusto query language", "Log-based alerts", "30-day hot retention"]} color="bg-orange-900/30" borderColor="border-orange-700" icon="📋" />
              </div>
            </Section>
          </div>
        )}

        {/* === LOW-LEVEL DESIGN === */}
        {activeTab === "lld" && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold text-white mb-1">Low-Level Design — URL Shortener Service (ASP.NET Core)</h2>
              <p className="text-gray-400 text-sm">CQRS + Mediator pattern separating command and query responsibilities</p>
            </div>

            {/* Controllers */}
            <Section title="🎮  Controllers — ASP.NET Core Web API">
              <div className="flex flex-wrap gap-4 justify-center">
                <ServiceBox title="UrlController" items={["[HttpPost] ShortenAsync()", "[HttpGet] GetByIdAsync()", "[HttpDelete] DeleteAsync()", "[HttpGet] GetAllAsync()"]} color="bg-gray-800" borderColor="border-gray-600" icon="🎮" />
                <ServiceBox title="RedirectController" items={["[HttpGet(\"{code}\")] RedirectAsync()", "Returns HTTP 301 / 302", "Caches 301 permanently", "Reads cache → DB fallback"]} color="bg-gray-800" borderColor="border-gray-600" icon="↪️" />
                <ServiceBox title="AnalyticsController" items={["[HttpGet] GetClickStats()", "[HttpGet] GetTopUrls()", "[HttpGet] GetGeoBreakdown()", "Read-only, query-side only"]} color="bg-gray-800" borderColor="border-gray-600" icon="📊" />
              </div>
            </Section>

            <Arrow dir="down" label="IMediator.Send() / Publish()" />

            {/* CQRS */}
            <Section title="📐  CQRS — MediatR Commands & Queries (MediatR + FluentValidation)">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="text-xs text-green-400 font-bold uppercase tracking-widest mb-2">Commands (Write Side)</div>
                  <ServiceBox title="CreateShortUrlCommand" items={["LongUrl, CustomAlias?, ExpiresAt?", "Handled by: CreateShortUrlHandler", "Validates: URL format, alias uniqueness", "Publishes: UrlCreatedEvent"]} color="bg-green-900/20" borderColor="border-green-800" icon="✏️" />
                  <ServiceBox title="DeleteUrlCommand" items={["ShortCode, ApiKeyId", "Validates ownership (API key)", "Soft delete in SQL", "Purges Redis + CDN cache"]} color="bg-green-900/20" borderColor="border-green-800" icon="🗑️" />
                  <ServiceBox title="UpdateUrlCommand" items={["ShortCode, NewLongUrl?, NewExpiry?", "Invalidates cache entry", "Audit log entry created"]} color="bg-green-900/20" borderColor="border-green-800" icon="🔄" />
                </div>
                <div className="space-y-3">
                  <div className="text-xs text-blue-400 font-bold uppercase tracking-widest mb-2">Queries (Read Side)</div>
                  <ServiceBox title="GetLongUrlQuery" items={["Input: shortCode (string)", "Cache-aside: Redis → SQL", "Returns: LongUrl + metadata", "Used by Redirect Service"]} color="bg-blue-900/20" borderColor="border-blue-800" icon="🔍" />
                  <ServiceBox title="GetUrlsByApiKeyQuery" items={["Paged result set", "Sorting + filtering params", "Read from SQL read replica"]} color="bg-blue-900/20" borderColor="border-blue-800" icon="📋" />
                  <ServiceBox title="GetClickStatsQuery" items={["ShortCode + date range", "Reads from Cosmos DB", "Aggregated by day/hour"]} color="bg-blue-900/20" borderColor="border-blue-800" icon="📈" />
                </div>
              </div>
            </Section>

            <Arrow dir="down" label="IUrlRepository / ICacheService" />

            {/* Services / Domain */}
            <Section title="🏛️  Domain Services & Infrastructure">
              <div className="flex flex-wrap gap-4 justify-center">
                <ServiceBox title="ShortCodeGenerator" subtitle="Unique code generation" items={["Base62 encode (a-z A-Z 0-9)", "7-char codes = 62^7 unique", "Collision check on insert", "Optional custom alias path"]} color="bg-purple-900/30" borderColor="border-purple-700" icon="🔢" />
                <ServiceBox title="UrlRepository" subtitle="IUrlRepository (SQL)" items={["Drizzle-style query via EF Core", "Insert with optimistic concurrency", "FindByCode (indexed lookup)", "SoftDelete with UpdatedAt"]} color="bg-purple-900/30" borderColor="border-purple-700" icon="🛢️" />
                <ServiceBox title="CacheService" subtitle="IDistributedCache (Redis)" items={["GetAsync / SetAsync / RemoveAsync", "JSON serialized DTO", "TTL = min(URL expiry, 24h)", "Fire-and-forget refresh"]} color="bg-purple-900/30" borderColor="border-purple-700" icon="⚡" />
                <ServiceBox title="EventPublisher" subtitle="Azure Service Bus SDK" items={["PublishAsync(UrlCreatedEvent)", "PublishAsync(UrlClickedEvent)", "Outbox pattern for reliability", "Dead-letter monitoring"]} color="bg-purple-900/30" borderColor="border-purple-700" icon="📨" />
              </div>
            </Section>

            <Arrow dir="down" label="DbContext / IDistributedCache / ServiceBusClient" />

            {/* DB Schema */}
            <Section title="📄  Database Schema — Azure SQL (EF Core / Code-First)">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-900 rounded-xl border border-gray-700 p-4 font-mono text-[11px]">
                  <div className="text-indigo-400 font-bold mb-2">urls</div>
                  <div className="text-gray-300 space-y-1">
                    <div>🔑 <span className="text-yellow-400">id</span> UNIQUEIDENTIFIER PK</div>
                    <div>▸ <span className="text-green-400">short_code</span> NVARCHAR(20) UNIQUE</div>
                    <div>▸ <span className="text-green-400">long_url</span> NVARCHAR(2048)</div>
                    <div>▸ <span className="text-blue-400">api_key_id</span> FK → api_keys</div>
                    <div>▸ <span className="text-gray-400">custom_alias</span> NVARCHAR(100)</div>
                    <div>▸ <span className="text-gray-400">expires_at</span> DATETIMEOFFSET?</div>
                    <div>▸ <span className="text-gray-400">is_deleted</span> BIT DEFAULT 0</div>
                    <div>▸ <span className="text-gray-400">created_at</span> DATETIMEOFFSET</div>
                    <div>▸ <span className="text-gray-400">updated_at</span> DATETIMEOFFSET</div>
                    <div className="mt-2 text-gray-500">IDX: short_code, api_key_id, expires_at</div>
                  </div>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-700 p-4 font-mono text-[11px]">
                  <div className="text-indigo-400 font-bold mb-2">api_keys</div>
                  <div className="text-gray-300 space-y-1">
                    <div>🔑 <span className="text-yellow-400">id</span> UNIQUEIDENTIFIER PK</div>
                    <div>▸ <span className="text-green-400">key_hash</span> NVARCHAR(64) UNIQUE</div>
                    <div>▸ <span className="text-green-400">name</span> NVARCHAR(100)</div>
                    <div>▸ <span className="text-blue-400">owner_id</span> NVARCHAR(255)</div>
                    <div>▸ <span className="text-gray-400">rate_limit_tier</span> INT</div>
                    <div>▸ <span className="text-gray-400">is_active</span> BIT DEFAULT 1</div>
                    <div>▸ <span className="text-gray-400">last_used_at</span> DATETIMEOFFSET</div>
                    <div>▸ <span className="text-gray-400">created_at</span> DATETIMEOFFSET</div>
                  </div>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-700 p-4 font-mono text-[11px]">
                  <div className="text-indigo-400 font-bold mb-2">click_events (Cosmos DB)</div>
                  <div className="text-gray-300 space-y-1">
                    <div>🔑 <span className="text-yellow-400">id</span> string (GUID)</div>
                    <div>▸ <span className="text-green-400">short_code</span> string (partition)</div>
                    <div>▸ <span className="text-green-400">timestamp</span> DateTimeOffset</div>
                    <div>▸ <span className="text-blue-400">ip_address</span> string</div>
                    <div>▸ <span className="text-gray-400">country</span> string (geo-IP)</div>
                    <div>▸ <span className="text-gray-400">city</span> string</div>
                    <div>▸ <span className="text-gray-400">device_type</span> string</div>
                    <div>▸ <span className="text-gray-400">referrer</span> string?</div>
                    <div>▸ <span className="text-gray-400">user_agent</span> string</div>
                    <div className="mt-2 text-gray-500">TTL: 365 days</div>
                  </div>
                </div>
              </div>
            </Section>
          </div>
        )}

        {/* === REQUEST FLOW === */}
        {activeTab === "flow" && (
          <div className="space-y-8">
            <div className="text-center mb-4">
              <h2 className="text-lg font-bold text-white mb-1">Request Flow — Two Critical Paths</h2>
              <p className="text-gray-400 text-sm">Every TinyURL request follows one of two high-performance paths</p>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {/* Shorten Flow */}
              <Section title="✂️  POST /api/shorten — Create TinyURL">
                <div className="space-y-4">
                  <FlowStep step={1} label="Client sends POST /api/shorten" tech="Body: { longUrl, customAlias?, expiresAt? } + API-Key header" color="bg-indigo-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={2} label="APIM validates API key & rate limit" tech="Azure API Management policy: check key hash, enforce tier limit (e.g. 1000 req/min)" color="bg-blue-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={3} label="URL Shortener Service receives request" tech="ASP.NET Core controller → FluentValidation → MediatR pipeline" color="bg-purple-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={4} label="CreateShortUrlHandler executes" tech="Generate Base62 code → check alias collision in SQL → insert row → publish UrlCreatedEvent" color="bg-purple-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={5} label="Write to Azure SQL Database" tech="EF Core + optimistic concurrency. Retry on UniqueConstraintException (collision retry)" color="bg-green-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={6} label="Populate Redis cache (async)" tech="IDistributedCache.SetAsync(code, longUrl, TTL) — fire-and-forget, doesn't block response" color="bg-green-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={7} label="Publish UrlCreatedEvent to Service Bus" tech="Analytics Service consumes async — decoupled, at-least-once delivery" color="bg-yellow-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={8} label="Return 201 Created" tech='{ shortUrl: "https://tiny.ly/Ab3Xy9", shortCode: "Ab3Xy9", expiresAt: ... }' color="bg-gray-600 text-white" />
                </div>
              </Section>

              {/* Redirect Flow */}
              <Section title="↪️  GET /{code} — Redirect to Original URL">
                <div className="space-y-4">
                  <FlowStep step={1} label="Client requests GET /Ab3Xy9" tech="Browser click, QR scan, or API call. No auth required." color="bg-indigo-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={2} label="Azure CDN checks edge cache" tech="If 301 previously cached at PoP → return immediately without hitting origin (sub-10ms)" color="bg-blue-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={3} label="CDN miss → APIM → Redirect Service" tech="ASP.NET Core minimal API or controller handles the short code lookup" color="bg-blue-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={4} label="Redis cache lookup (L1)" tech='IDistributedCache.GetAsync("url:Ab3Xy9") → hit: ~1ms latency' color="bg-green-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={5} label="Cache miss → Azure SQL read replica" tech='SELECT long_url FROM urls WHERE short_code = "Ab3Xy9" AND is_deleted = 0 AND (expires_at IS NULL OR expires_at > NOW())' color="bg-green-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={6} label="SQL result → repopulate Redis" tech="Async cache repopulation. Next request hits cache instead of DB (cache warming)." color="bg-green-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={7} label="Publish UrlClickedEvent (fire-and-forget)" tech="Azure Service Bus → Analytics Service. IP, timestamp, user-agent, referer captured." color="bg-yellow-700 text-white" />
                  <Arrow dir="down" />
                  <FlowStep step={8} label="Return HTTP 301/302 Redirect" tech="Location: https://original-long-url.com/... | CDN caches 301 at edge for next visitor" color="bg-gray-600 text-white" />
                </div>
              </Section>
            </div>

            {/* Persistence guarantee */}
            <Section title="💾  Persistence & Reliability Guarantees">
              <div className="grid grid-cols-3 gap-4">
                <ServiceBox title="Outbox Pattern" subtitle="No event loss on crash" items={["UrlCreatedEvent saved to outbox table in same SQL transaction as URL insert", "Background worker polls outbox and publishes to Service Bus", "Ensures exactly-once delivery"]} color="bg-indigo-900/30" borderColor="border-indigo-700" icon="📬" />
                <ServiceBox title="Idempotent Consumers" subtitle="Analytics Service" items={["Each ClickEvent has a unique event ID", "Analytics worker deduplicates on insert to Cosmos DB", "Safe to replay on failure"]} color="bg-indigo-900/30" borderColor="border-indigo-700" icon="🔁" />
                <ServiceBox title="Graceful Expiry" subtitle="URL lifecycle" items={["ExpiryCleanupWorker runs every hour", "Soft-deletes expired rows in SQL", "Removes Redis keys proactively", "Sends UrlExpiredEvent for audit"]} color="bg-indigo-900/30" borderColor="border-indigo-700" icon="⏰" />
              </div>
            </Section>
          </div>
        )}

        {/* === DESIGN PATTERNS === */}
        {activeTab === "patterns" && (
          <div className="space-y-6">
            <div className="text-center mb-4">
              <h2 className="text-lg font-bold text-white mb-1">Design Patterns Applied in .NET / C#</h2>
              <p className="text-gray-400 text-sm">All patterns implemented using Microsoft-recommended libraries and ASP.NET Core built-ins</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <PatternCard
                pattern="📐"
                title="CQRS (Command Query Responsibility Segregation)"
                desc="Separate read and write models. Commands mutate state; queries only read. Enables independent scaling of read/write paths."
                dotnet="MediatR 12 · IRequest<T> · IRequestHandler<T> · INotification"
              />
              <PatternCard
                pattern="🔌"
                title="Mediator Pattern"
                desc="Decouples controllers from business logic. Controllers send commands/queries through IMediator. Enables cross-cutting pipelines (logging, validation, caching)."
                dotnet="MediatR · IPipelineBehavior<TRequest, TResponse> · ValidationBehavior"
              />
              <PatternCard
                pattern="⚡"
                title="Cache-Aside Pattern"
                desc="Application manages cache lifecycle. On read: check cache → miss → read DB → populate cache. On write: update DB → invalidate cache."
                dotnet="IDistributedCache · StackExchange.Redis · ICacheService abstraction"
              />
              <PatternCard
                pattern="📦"
                title="Repository Pattern"
                desc="Abstracts data access behind an interface. Allows swapping storage implementations. Enables unit testing with in-memory fakes."
                dotnet="IUrlRepository · EF Core DbContext · Repository<T> base class"
              />
              <PatternCard
                pattern="🔌"
                title="Circuit Breaker Pattern"
                desc="Prevents cascading failures. Trips after N consecutive failures, short-circuits calls for a cooldown window, then half-opens to test recovery."
                dotnet="Polly v8 · ResiliencePipeline · CircuitBreakerStrategyOptions"
              />
              <PatternCard
                pattern="🔄"
                title="Retry with Exponential Backoff"
                desc="Transient fault handling for SQL, Redis, and Service Bus. Retry with jitter to avoid thundering herd. Honors Polly's retry budget."
                dotnet="Polly · RetryStrategyOptions · AddResiliencePipeline() · IHttpClientFactory"
              />
              <PatternCard
                pattern="📬"
                title="Outbox Pattern (Transactional)"
                desc="Atomically save domain events alongside data changes in the same DB transaction. Background worker publishes events to Service Bus. Prevents lost events on crash."
                dotnet="EF Core transactions · OutboxMessage entity · IHostedService worker"
              />
              <PatternCard
                pattern="🏭"
                title="Factory Pattern (ShortCode Generation)"
                desc="IShortCodeGenerator abstraction allows plugging in different algorithms (Base62, NanoID, custom). Tested independently. Collision-retry logic encapsulated."
                dotnet="IShortCodeGenerator · Base62ShortCodeGenerator : IShortCodeGenerator"
              />
              <PatternCard
                pattern="🔗"
                title="Chain of Responsibility (Pipeline Behaviors)"
                desc="MediatR pipeline behaviors form a processing chain: Logging → Validation → Authorization → Caching → Handler. Each behavior wraps the next."
                dotnet="IPipelineBehavior<TRequest, TResponse> · LoggingBehavior · ValidationBehavior"
              />
              <PatternCard
                pattern="👁️"
                title="Observer / Event-Driven"
                desc="Domain events (UrlCreated, UrlClicked, UrlExpired) published to Azure Service Bus. Analytics and Audit services observe without coupling to URL service."
                dotnet="INotificationHandler<T> · MediatR.Publish() · Azure.Messaging.ServiceBus"
              />
              <PatternCard
                pattern="🔧"
                title="Options Pattern (Configuration)"
                desc="Strongly-typed, validated configuration classes injected via DI. No magic strings. Validated at startup with DataAnnotations or FluentValidation."
                dotnet="IOptions<T> · IOptionsSnapshot<T> · BindConfiguration() · ValidateOnStart()"
              />
              <PatternCard
                pattern="🩺"
                title="Health Check Pattern"
                desc="Each service exposes /healthz and /readyz endpoints. AKS liveness/readiness probes use them. Checks SQL, Redis, and Service Bus connectivity."
                dotnet="IHealthCheck · AddSqlServer() · AddRedis() · MapHealthChecks(\"/healthz\")"
              />
            </div>

            <Section title="🏗️  Dependency Injection & Composition Root (ASP.NET Core)">
              <div className="bg-gray-900 rounded-xl border border-gray-700 p-5 font-mono text-[11px] overflow-x-auto">
                <div className="text-gray-400 mb-2">// Program.cs — Service Registration</div>
                <div className="text-green-400">var builder = WebApplication.CreateBuilder(args);</div>
                <br />
                <div className="text-gray-300">builder.Services</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddMediatR</span>(cfg =&gt; cfg.RegisterServicesFromAssembly(typeof(Program).Assembly))</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddValidatorsFromAssembly</span>(typeof(Program).Assembly) <span className="text-gray-600">// FluentValidation</span></div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddStackExchangeRedisCache</span>(opts =&gt; opts.Configuration = builder.Configuration["Redis:Connection"])</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddDbContext&lt;AppDbContext&gt;</span>(opts =&gt; opts.UseSqlServer(builder.Configuration["Sql:Connection"]))</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddScoped&lt;IUrlRepository, UrlRepository&gt;</span>()</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddScoped&lt;IShortCodeGenerator, Base62ShortCodeGenerator&gt;</span>()</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddScoped&lt;ICacheService, RedisCacheService&gt;</span>()</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddSingleton&lt;IEventPublisher, ServiceBusEventPublisher&gt;</span>()</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddResiliencePipeline</span>("url-lookup", builder =&gt; builder</div>
                <div className="text-gray-300 ml-8">.AddCircuitBreaker(new CircuitBreakerStrategyOptions())</div>
                <div className="text-gray-300 ml-8">.AddRetry(new RetryStrategyOptions()))</div>
                <div className="text-gray-300 ml-4"><span className="text-blue-400">.AddHealthChecks</span>()</div>
                <div className="text-gray-300 ml-8">.AddSqlServer(builder.Configuration["Sql:Connection"])</div>
                <div className="text-gray-300 ml-8">.AddRedis(builder.Configuration["Redis:Connection"])</div>
                <div className="text-gray-300 ml-8">.AddAzureServiceBusTopic(...);</div>
                <br />
                <div className="text-gray-300"><span className="text-green-400">var app</span> = builder.Build();</div>
                <div className="text-gray-300">app.<span className="text-blue-400">MapControllers</span>();</div>
                <div className="text-gray-300">app.<span className="text-blue-400">MapHealthChecks</span>(<span className="text-yellow-400">"/healthz"</span>);</div>
                <div className="text-gray-300">app.<span className="text-blue-400">Run</span>();</div>
              </div>
            </Section>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-800 bg-gray-900/50 px-8 py-4 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-3 text-[10px] text-gray-500">
          <span className="bg-gray-800 px-2 py-1 rounded">ASP.NET Core 9</span>
          <span className="bg-gray-800 px-2 py-1 rounded">C# 13</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure API Management</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure Cache for Redis</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure SQL Database</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure Cosmos DB</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure Service Bus</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure AKS</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Azure CDN</span>
          <span className="bg-gray-800 px-2 py-1 rounded">MediatR 12</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Entity Framework Core</span>
          <span className="bg-gray-800 px-2 py-1 rounded">FluentValidation</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Polly v8</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Serilog</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Application Insights</span>
          <span className="bg-gray-800 px-2 py-1 rounded">Docker + Helm</span>
        </div>
      </div>
    </div>
  );
}
