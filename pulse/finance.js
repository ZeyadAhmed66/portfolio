const pulseMoney = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 2, trailingZeroDisplay: 'stripIfInteger'
});

function financeMoney(value) {
  return value == null ? 'Pending' : pulseMoney.format(value);
}

function financePercent(value) {
  return value == null ? '—' : `${value.toFixed(1)}%`;
}

function summarizeFinance(projects) {
  const financial = projects.filter(item => Number.isFinite(item.revenueUsd) && Number.isFinite(item.grossProfitUsd));
  const scored = projects.filter(item => (!item.status || item.status === 'Final') && Number.isFinite(item.score));
  const count = financial.length;
  const revenue = count ? financial.reduce((sum, item) => sum + item.revenueUsd, 0) : null;
  const gp = count ? financial.reduce((sum, item) => sum + item.grossProfitUsd, 0) : null;
  return {
    projects: projects.length,
    count,
    scored: scored.length,
    revenue,
    gp,
    expenses: count ? revenue - gp : null,
    margin: revenue ? gp / revenue * 100 : null,
    avgRevenue: count ? revenue / count : null,
    avgGp: count ? gp / count : null,
    avgScore: scored.length ? scored.reduce((sum, item) => sum + item.score, 0) / scored.length : null
  };
}

function pulseDate(year, month, day = 1) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

function pulsePeriodRange({ mode, year, month, quarter, week, start, end }) {
  if (mode === 'quarter') {
    const offset = (quarter - 1) * 3;
    return { start: pulseDate(year, offset), end: pulseDate(year, offset + 3, 0) };
  }
  if (mode === 'month') return { start: pulseDate(year, month - 1), end: pulseDate(year, month, 0) };
  if (mode === 'week' && week) {
    const date = new Date(week + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
    const monday = date.toISOString().slice(0, 10);
    date.setUTCDate(date.getUTCDate() + 6);
    return { start: monday, end: date.toISOString().slice(0, 10) };
  }
  if (mode === 'custom' && start && end && start <= end) return { start, end };
  return { start: pulseDate(year, 0), end: pulseDate(year, 11, 31) };
}
