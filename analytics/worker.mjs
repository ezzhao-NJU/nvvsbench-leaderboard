const site = "https://ezzhao-nju.github.io";
const dayMs = 86400000;
const headers = {
  "Access-Control-Allow-Origin": site,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Cache-Control": "no-store",
};

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/api/visits") return new Response(null, { status: 404 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    if (request.method === "POST") {
      if (request.headers.get("Origin") !== site) return new Response(null, { status: 403, headers });
      const code = request.cf?.country;
      const country = /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : "ZZ";
      await env.DB.prepare(`
        INSERT INTO daily_visits (day, country, visits) VALUES (?, ?, 1)
        ON CONFLICT (day, country) DO UPDATE SET visits = visits + 1
      `).bind(today, country).run();
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "GET") return new Response(null, { status: 405, headers });
    const dates = Array.from({ length: 30 }, (_, i) =>
      new Date(now.getTime() - (29 - i) * dayMs).toISOString().slice(0, 10));
    const [regions, days] = await env.DB.batch([
      env.DB.prepare(`SELECT country AS code, SUM(visits) AS count,
        SUM(CASE WHEN day >= ? THEN visits ELSE 0 END) AS last30Days
        FROM daily_visits GROUP BY country`).bind(dates[0]),
      env.DB.prepare(`SELECT day, SUM(visits) AS count FROM daily_visits
        WHERE day >= ? GROUP BY day`).bind(dates[0]),
    ]);
    const daily = new Map(days.results.map(row => [row.day, row.count]));
    return Response.json({
      total: regions.results.reduce((sum, row) => sum + row.count, 0),
      countries: regions.results.filter(row => row.code !== "ZZ"),
      last30Days: days.results.reduce((sum, row) => sum + row.count, 0),
      recentDays: dates.map(date => ({ date, count: daily.get(date) ?? 0 })),
      updatedAt: now.toISOString(),
    }, { headers });
  },
};
