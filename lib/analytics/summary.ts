import { isDayInRange, sortDayKeysAsc } from "./dates";
import type {
  AnalyticsCounterMap,
  AnalyticsDailyRollup,
  AnalyticsProjectRecord,
  AnalyticsRange,
  AnalyticsSeriesPoint,
  AnalyticsSummary,
  AnalyticsTotals,
  BrowserCategory,
  DeviceCategory,
  PostAnalyticsDailyRollup,
  TrafficSource
} from "./types";

function roundRate(value: number) {
  return Math.round(value * 10) / 10;
}

export function emptyAnalyticsTotals(): AnalyticsTotals {
  return {
    launchViews: 0,
    updatesViews: 0,
    postViews: 0,
    totalViews: 0,
    ctaClicks: 0,
    shareClicks: 0,
    copyLinks: 0,
    shareActions: 0,
    totalEvents: 0,
    ctaRate: 0,
    shareRate: 0
  };
}

export function mergeCounterMaps<T extends string>(maps: Array<AnalyticsCounterMap<T>>) {
  return maps.reduce<AnalyticsCounterMap<T>>((merged, map) => {
    Object.entries(map).forEach(([key, value]) => {
      merged[key as T] = (merged[key as T] || 0) + Number(value || 0);
    });
    return merged;
  }, {});
}

export function topCounterKey<T extends string>(map: AnalyticsCounterMap<T>) {
  const [entry] = Object.entries(map).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0));
  return entry?.[0] as T | undefined;
}

export function totalsFromDaily(rows: AnalyticsDailyRollup[]) {
  const totals = rows.reduce(
    (sum, row) => ({
      launchViews: sum.launchViews + row.launchPageViews,
      updatesViews: sum.updatesViews + row.updatesPageViews,
      postViews: sum.postViews + row.postViews,
      ctaClicks: sum.ctaClicks + row.ctaClicks,
      shareClicks: sum.shareClicks + row.shareClicks,
      copyLinks: sum.copyLinks + row.copyLinks,
      totalEvents: sum.totalEvents + row.totalEvents
    }),
    { launchViews: 0, updatesViews: 0, postViews: 0, ctaClicks: 0, shareClicks: 0, copyLinks: 0, totalEvents: 0 }
  );
  const totalViews = totals.launchViews + totals.updatesViews + totals.postViews;
  const shareActions = totals.shareClicks + totals.copyLinks;

  return {
    ...totals,
    totalViews,
    shareActions,
    ctaRate: totalViews > 0 ? roundRate((totals.ctaClicks / totalViews) * 100) : 0,
    shareRate: totalViews > 0 ? roundRate((shareActions / totalViews) * 100) : 0
  };
}

export function seriesFromDaily(rows: AnalyticsDailyRollup[]): AnalyticsSeriesPoint[] {
  const grouped = rows.reduce<Record<string, AnalyticsSeriesPoint>>((map, row) => {
    const current = map[row.dayKey] || { dayKey: row.dayKey, views: 0, ctaClicks: 0, shares: 0 };
    current.views += row.launchPageViews + row.updatesPageViews + row.postViews;
    current.ctaClicks += row.ctaClicks;
    current.shares += row.shareClicks + row.copyLinks;
    map[row.dayKey] = current;
    return map;
  }, {});

  return sortDayKeysAsc(Object.keys(grouped)).map((key) => grouped[key]);
}

export function filterDailyByRange<T extends { dayKey: string }>(rows: T[], range: AnalyticsRange) {
  return rows.filter((row) => isDayInRange(row.dayKey, range));
}

export function buildAnalyticsSummary(records: AnalyticsProjectRecord[]): AnalyticsSummary {
  const dailyRows = records.flatMap((record) => record.daily);
  const totals = totalsFromDaily(dailyRows);
  const sourceCounts = mergeCounterMaps<TrafficSource>(dailyRows.map((row) => row.sourceCounts));
  const deviceCounts = mergeCounterMaps<DeviceCategory>(dailyRows.map((row) => row.deviceCounts));
  const browserCounts = mergeCounterMaps<BrowserCategory>(dailyRows.map((row) => row.browserCounts));
  const topPosts = records
    .flatMap((record) =>
      record.posts.map((post) => {
        const postRows = record.postDaily[post.slug] || [];
        return {
          project: record.project,
          post,
          views: postRows.reduce((total, row) => total + row.postViews, 0),
          shares: postRows.reduce((total, row) => total + row.shareClicks + row.copyLinks, 0)
        };
      })
    )
    .sort((a, b) => b.views + b.shares - (a.views + a.shares))
    .slice(0, 5);

  return {
    records,
    totals,
    series: seriesFromDaily(dailyRows),
    sourceCounts,
    deviceCounts,
    browserCounts,
    topPosts,
    publicPageCount: records.filter((record) => record.publicPage?.isPublic).length
  };
}

export function projectAnalyticsRecommendations(record: AnalyticsProjectRecord) {
  const recommendations: string[] = [];
  if (!record.publicPage?.isPublic) {
    recommendations.push("Enable the public Dispatch page before expecting engagement data.");
    return recommendations;
  }
  if (record.totals.totalViews === 0) recommendations.push("Share the public launch page to start collecting privacy-safe engagement signals.");
  if (record.totals.ctaRate < 3 && record.totals.totalViews >= 10) recommendations.push("Improve CTA placement or wording; the current click rate is still quiet.");
  if (record.totals.shareRate < 2 && record.totals.totalViews >= 10) recommendations.push("Add a stronger announcement hook to encourage shares and copied links.");
  if (record.posts.length > 0 && record.totals.postViews === 0) recommendations.push("Link directly to an update post from social captions to lift post reads.");
  if (recommendations.length === 0) recommendations.push("Engagement looks healthy. Keep publishing concise updates and re-share major milestones.");
  return recommendations.slice(0, 4);
}

export function postRowsTotal(rows: PostAnalyticsDailyRollup[]) {
  return rows.reduce(
    (total, row) => ({
      views: total.views + row.postViews,
      shares: total.shares + row.shareClicks + row.copyLinks
    }),
    { views: 0, shares: 0 }
  );
}
