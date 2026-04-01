import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { urlsTable, clickEventsTable } from "@workspace/db/schema";
import { eq, sql, desc, and } from "drizzle-orm";
import { GetTopUrlsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/summary", async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [[totals], [todayUrls], [todayClicks]] = await Promise.all([
    db
      .select({
        totalUrls: sql<number>`count(*)::int`,
        totalClicks: sql<number>`sum(${urlsTable.clickCount})::int`,
      })
      .from(urlsTable)
      .where(eq(urlsTable.isDeleted, false)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(urlsTable)
      .where(and(eq(urlsTable.isDeleted, false), sql`${urlsTable.createdAt} >= ${today}`)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(clickEventsTable)
      .where(sql`${clickEventsTable.clickedAt} >= ${today}`),
  ]);

  const totalUrls = totals.totalUrls ?? 0;
  const totalClicks = totals.totalClicks ?? 0;
  const avgClicksPerUrl = totalUrls > 0 ? totalClicks / totalUrls : 0;

  res.json({
    totalUrls,
    totalClicks,
    urlsCreatedToday: todayUrls.count ?? 0,
    clicksToday: todayClicks.count ?? 0,
    avgClicksPerUrl: Math.round(avgClicksPerUrl * 10) / 10,
  });
});

router.get("/stats/top-urls", async (req, res) => {
  const { limit } = GetTopUrlsQueryParams.parse(req.query);
  const numLimit = limit ?? 5;

  const urls = await db
    .select()
    .from(urlsTable)
    .where(eq(urlsTable.isDeleted, false))
    .orderBy(desc(urlsTable.clickCount))
    .limit(numLimit);

  res.json(
    urls.map((url) => ({
      id: url.id,
      shortCode: url.shortCode,
      longUrl: url.longUrl,
      customAlias: url.customAlias ?? null,
      clickCount: url.clickCount,
      expiresAt: url.expiresAt?.toISOString() ?? null,
      createdAt: url.createdAt.toISOString(),
      updatedAt: url.updatedAt.toISOString(),
    })),
  );
});

export default router;
