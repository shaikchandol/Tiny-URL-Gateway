import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { urlsTable, clickEventsTable } from "@workspace/db/schema";
import { eq, and, ilike, or, sql, desc, isNull, gt } from "drizzle-orm";
import {
  CreateUrlBody,
  ListUrlsQueryParams,
  GetUrlParams,
  UpdateUrlBody,
  UpdateUrlParams,
  DeleteUrlParams,
  GetUrlClicksParams,
  GetUrlClicksQueryParams,
  ResolveShortCodeParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateShortCode(length = 7): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function toShortUrlDto(url: typeof urlsTable.$inferSelect) {
  return {
    id: url.id,
    shortCode: url.shortCode,
    longUrl: url.longUrl,
    customAlias: url.customAlias ?? null,
    clickCount: url.clickCount,
    expiresAt: url.expiresAt?.toISOString() ?? null,
    createdAt: url.createdAt.toISOString(),
    updatedAt: url.updatedAt.toISOString(),
  };
}

router.get("/urls", async (req, res) => {
  const params = ListUrlsQueryParams.parse(req.query);
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;

  const whereClause = and(
    eq(urlsTable.isDeleted, false),
    params.search
      ? or(
          ilike(urlsTable.longUrl, `%${params.search}%`),
          ilike(urlsTable.shortCode, `%${params.search}%`),
        )
      : undefined,
  );

  const [urls, [{ count }]] = await Promise.all([
    db
      .select()
      .from(urlsTable)
      .where(whereClause)
      .orderBy(desc(urlsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(urlsTable).where(whereClause),
  ]);

  res.json({
    urls: urls.map(toShortUrlDto),
    total: count,
    page,
    limit,
  });
});

router.post("/urls", async (req, res) => {
  const body = CreateUrlBody.parse(req.body);

  let shortCode = body.customAlias ?? generateShortCode();

  if (body.customAlias) {
    const existing = await db
      .select()
      .from(urlsTable)
      .where(and(eq(urlsTable.shortCode, shortCode), eq(urlsTable.isDeleted, false)))
      .limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "conflict", message: "Custom alias is already taken" });
      return;
    }
  } else {
    let attempts = 0;
    while (attempts < 5) {
      const existing = await db
        .select()
        .from(urlsTable)
        .where(eq(urlsTable.shortCode, shortCode))
        .limit(1);
      if (existing.length === 0) break;
      shortCode = generateShortCode();
      attempts++;
    }
  }

  const [inserted] = await db
    .insert(urlsTable)
    .values({
      shortCode,
      longUrl: body.longUrl,
      customAlias: body.customAlias ?? null,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
    })
    .returning();

  res.status(201).json(toShortUrlDto(inserted));
});

router.get("/urls/:id", async (req, res) => {
  const { id } = GetUrlParams.parse(req.params);

  const [url] = await db
    .select()
    .from(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.isDeleted, false)))
    .limit(1);

  if (!url) {
    res.status(404).json({ error: "not_found", message: "URL not found" });
    return;
  }

  res.json(toShortUrlDto(url));
});

router.patch("/urls/:id", async (req, res) => {
  const { id } = UpdateUrlParams.parse(req.params);
  const body = UpdateUrlBody.parse(req.body);

  const [existing] = await db
    .select()
    .from(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.isDeleted, false)))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "not_found", message: "URL not found" });
    return;
  }

  const [updated] = await db
    .update(urlsTable)
    .set({
      longUrl: body.longUrl ?? existing.longUrl,
      expiresAt: body.expiresAt !== undefined ? (body.expiresAt ? new Date(body.expiresAt) : null) : existing.expiresAt,
      updatedAt: new Date(),
    })
    .where(eq(urlsTable.id, id))
    .returning();

  res.json(toShortUrlDto(updated));
});

router.delete("/urls/:id", async (req, res) => {
  const { id } = DeleteUrlParams.parse(req.params);

  const [existing] = await db
    .select()
    .from(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.isDeleted, false)))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "not_found", message: "URL not found" });
    return;
  }

  await db.update(urlsTable).set({ isDeleted: true, updatedAt: new Date() }).where(eq(urlsTable.id, id));

  res.status(204).send();
});

router.get("/urls/:id/clicks", async (req, res) => {
  const { id } = GetUrlClicksParams.parse(req.params);
  const { days } = GetUrlClicksQueryParams.parse(req.query);
  const numDays = days ?? 30;

  const [url] = await db
    .select()
    .from(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.isDeleted, false)))
    .limit(1);

  if (!url) {
    res.status(404).json({ error: "not_found", message: "URL not found" });
    return;
  }

  const since = new Date();
  since.setDate(since.getDate() - numDays);

  const clickData = await db
    .select({
      date: sql<string>`DATE(${clickEventsTable.clickedAt})::text`,
      clicks: sql<number>`count(*)::int`,
    })
    .from(clickEventsTable)
    .where(and(eq(clickEventsTable.urlId, id), gt(clickEventsTable.clickedAt, since)))
    .groupBy(sql`DATE(${clickEventsTable.clickedAt})`)
    .orderBy(sql`DATE(${clickEventsTable.clickedAt})`);

  res.json({
    shortCode: url.shortCode,
    totalClicks: url.clickCount,
    data: clickData,
  });
});

router.get("/r/:code", async (req, res) => {
  const { code } = ResolveShortCodeParams.parse(req.params);

  const [url] = await db
    .select()
    .from(urlsTable)
    .where(
      and(
        eq(urlsTable.shortCode, code),
        eq(urlsTable.isDeleted, false),
        or(isNull(urlsTable.expiresAt), gt(urlsTable.expiresAt, new Date())),
      ),
    )
    .limit(1);

  if (!url) {
    res.status(404).json({ error: "not_found", message: "Short code not found or expired" });
    return;
  }

  await db
    .insert(clickEventsTable)
    .values({ urlId: url.id, shortCode: url.shortCode })
    .catch(() => {});

  await db
    .update(urlsTable)
    .set({ clickCount: sql`${urlsTable.clickCount} + 1`, updatedAt: new Date() })
    .where(eq(urlsTable.id, url.id))
    .catch(() => {});

  res.json({ longUrl: url.longUrl, shortCode: url.shortCode });
});

export default router;
