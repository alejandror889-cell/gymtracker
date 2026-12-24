/* Gráfico SVG offline de progreso por ejercicio (sin librerías externas ni CDN). */
(function () {
  window.GT = window.GT || {};

  function extractMetricValue(entry, metric) {
    if (!entry || !Array.isArray(entry.sets)) return null;
    const validSets = entry.sets.filter((s) => s && s.done);
    if (validSets.length === 0) return null;

    if (metric === 'maxWeight') {
      const ws = validSets
        .map((s) => Number(s.weight))
        .filter((n) => !isNaN(n) && n > 0);
      if (ws.length === 0) return null;
      return Math.max.apply(null, ws);
    }
    if (metric === 'maxReps') {
      const rs = validSets
        .map((s) => Number(s.reps))
        .filter((n) => !isNaN(n) && n > 0);
      if (rs.length === 0) return null;
      return Math.max.apply(null, rs);
    }
    if (metric === 'totalReps') {
      const rs = validSets
        .map((s) => Number(s.reps))
        .filter((n) => !isNaN(n) && n > 0);
      if (rs.length === 0) return null;
      return rs.reduce((a, b) => a + b, 0);
    }
    return null;
  }

  function formatShortDate(dateStr) {
    const parts = String(dateStr || '').split('-');
    if (parts.length !== 3) return String(dateStr || '');
    return parts[2] + '/' + parts[1];
  }

  function escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function buildProgressChartSvg(historyEntries, metric) {
    const mode = metric || 'maxWeight';
    const unit = mode === 'maxWeight' ? ' kg' : ' reps';
    const label =
      mode === 'maxWeight'
        ? 'Peso máx (kg)'
        : mode === 'maxReps'
        ? 'Reps máx / serie'
        : 'Reps totales';

    const points = (Array.isArray(historyEntries) ? historyEntries : [])
      .map((entry) => ({
        date: entry.date,
        value: extractMetricValue(entry, mode),
        pain: Number(entry.pain) || 0,
        rpe: entry.rpe
      }))
      .filter((p) => p.value !== null);

    if (points.length === 0) {
      return (
        '<div class="chart-empty">' +
        '<p>Aún no hay datos de <strong>' +
        escapeAttr(label) +
        '</strong> para graficar.</p>' +
        '</div>'
      );
    }

    const W = 340;
    const H = 180;
    const padL = 42;
    const padR = 16;
    const padT = 20;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = points.map((p) => p.value);
    let minV = Math.min.apply(null, vals);
    let maxV = Math.max.apply(null, vals);
    if (minV === maxV) {
      minV = Math.max(0, minV - (mode === 'maxWeight' ? 5 : 2));
      maxV = maxV + (mode === 'maxWeight' ? 5 : 2);
    } else {
      const margin = (maxV - minV) * 0.15;
      minV = Math.max(0, minV - margin);
      maxV = maxV + margin;
    }

    const xAt = (idx) => {
      if (points.length === 1) return padL + plotW / 2;
      return padL + (idx / (points.length - 1)) * plotW;
    };
    const yAt = (v) => {
      return padT + plotH - ((v - minV) / (maxV - minV)) * plotH;
    };

    const gridLines = [];
    const yTicks = 3;
    for (let i = 0; i <= yTicks; i++) {
      const ratio = i / yTicks;
      const v = minV + ratio * (maxV - minV);
      const y = yAt(v);
      const txt = Math.round(v * 10) / 10;
      gridLines.push(
        '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#1e293b" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#94a3b8" font-family="ui-monospace,monospace">' + txt + '</text>'
      );
    }

    const coords = points.map((p, i) => ({
      x: xAt(i),
      y: yAt(p.value),
      p: p
    }));

    let polylineSvg = '';
    if (coords.length >= 2) {
      const ptsAttr = coords.map((c) => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
      const areaAttr =
        coords[0].x.toFixed(1) + ',' + (padT + plotH).toFixed(1) + ' ' +
        ptsAttr + ' ' +
        coords[coords.length - 1].x.toFixed(1) + ',' + (padT + plotH).toFixed(1);
      polylineSvg =
        '<polygon points="' + areaAttr + '" fill="#10b981" fill-opacity="0.12"/>' +
        '<polyline points="' + ptsAttr + '" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    }

    const dotsSvg = coords
      .map((c, i) => {
        const hasPain = c.p.pain > 0;
        const fill = hasPain ? '#ef4444' : '#10b981';
        const stroke = hasPain ? '#fca5a5' : '#020617';
        const valText = Math.round(c.p.value * 10) / 10;
        const showLabel =
          coords.length <= 6 || i === 0 || i === coords.length - 1 || i === Math.floor(coords.length / 2);
        return (
          (hasPain
            ? '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="8" fill="none" stroke="#ef4444" stroke-width="1.5" opacity="0.6"/>'
            : '') +
          '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="4.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5">' +
          '<title>' + escapeAttr(c.p.date + ': ' + valText + unit + (hasPain ? ' (dolor ' + c.p.pain + '/10)' : '')) + '</title>' +
          '</circle>' +
          (showLabel
            ? '<text x="' + c.x.toFixed(1) + '" y="' + (c.y - 9).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + (hasPain ? '#fca5a5' : '#f8fafc') + '" font-family="ui-monospace,monospace">' + valText + '</text>' +
              '<text x="' + c.x.toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="9" fill="#94a3b8" font-family="ui-monospace,monospace">' + escapeAttr(formatShortDate(c.p.date)) + '</text>'
            : '')
        );
      })
      .join('');

    const last = points[points.length - 1];
    const hasPainAny = points.some((p) => p.pain > 0);
    return (
      '<svg class="progress-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de progreso: ' + escapeAttr(label) + '">' +
      gridLines.join('') +
      polylineSvg +
      dotsSvg +
      '</svg>' +
      '<div class="chart-caption">' +
      '<span>Último: <strong>' + escapeAttr(String(Math.round(last.value * 10) / 10) + unit) + '</strong> (' + escapeAttr(formatShortDate(last.date)) + ')</span>' +
      (hasPainAny ? '<span class="chart-pain-legend">● Punto rojo: sesión con dolor</span>' : '') +
      '</div>'
    );
  }

  function renderProgressChart(containerEl, historyEntries, metric) {
    if (!containerEl) return;
    containerEl.innerHTML = buildProgressChartSvg(historyEntries, metric);
  }

  window.GT.CHARTS = {
    extractMetricValue,
    buildProgressChartSvg,
    renderProgressChart
  };
})();
