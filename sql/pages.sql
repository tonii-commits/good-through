-- One row per page for the last 90 days: seen in Google, clicked, signed up, started using the product.
-- Written for BigQuery. The first table is Google's own Search Console export.
-- `analytics.signups` is a stand-in. Swap in your table: first_page, signed_up_at, activated_at.
WITH search AS (
  SELECT
    REGEXP_REPLACE(url, r'/*([?#].*)?$', '') AS page,
    SUM(impressions) AS views,
    SUM(clicks) AS clicks,
    SAFE_DIVIDE(SUM(sum_position), SUM(impressions)) + 1 AS position
  FROM `searchconsole.searchdata_url_impression`
  WHERE data_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 90 DAY)
  GROUP BY page
),
signups AS (
  SELECT
    REGEXP_REPLACE(first_page, r'/*([?#].*)?$', '') AS page,
    COUNT(*) AS signups,
    COUNTIF(activated_at IS NOT NULL) AS activated
  FROM `analytics.signups`
  WHERE DATE(signed_up_at) >= DATE_SUB(CURRENT_DATE(), INTERVAL 90 DAY)
  GROUP BY page
)
SELECT
  search.page,
  views,
  clicks,
  ROUND(position, 1) AS position,
  COALESCE(signups, 0) AS signups,
  COALESCE(activated, 0) AS activated
FROM search
LEFT JOIN signups USING (page)
ORDER BY activated DESC, views DESC;
