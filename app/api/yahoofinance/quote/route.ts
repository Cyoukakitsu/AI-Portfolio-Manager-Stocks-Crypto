// GET /api/yahoofinance/quote — 返回指定 symbol 的实时报价
import { NextRequest, NextResponse } from "next/server";
import yf from "@/lib/yahoo-finance";

// 进程内缓存 + 并发合并：同一 symbol 30s 内只打一次 Yahoo
// ponytail: 单实例内存缓存，多实例/serverless 下命中率下降，需要时换 Redis
const TTL = 30_000;
const cache = new Map<string, { at: number; p: Promise<Awaited<ReturnType<typeof yf.quote>>> }>();
function cachedQuote(symbol: string) {
  const hit = cache.get(symbol);
  if (hit && Date.now() - hit.at < TTL) return hit.p;
  const p = yf.quote(symbol);
  cache.set(symbol, { at: Date.now(), p });
  p.catch(() => cache.delete(symbol));
  return p;
}

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol");

  if (!symbol || symbol.trim() === "") {
    return NextResponse.json({ error: "symbol is required" }, { status: 400 });
  }

  try {
    const quote = await cachedQuote(symbol);

    if (!quote) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 });
    }

    const price = (quote.regularMarketPrice ??
      quote.postMarketPrice ??
      quote.preMarketPrice ??
      null) as number | null;
    const prevClose = (quote.regularMarketPreviousClose ?? null) as
      | number
      | null;

    return NextResponse.json({ price, prevClose }, { headers: { "Cache-Control": "private, max-age=30, stale-while-revalidate=120" } });
  } catch (err) {
    console.error(`[API] Error fetching quote for ${symbol}:`, err);
    return NextResponse.json(
      {
        error: "Failed to fetch quote",
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}
