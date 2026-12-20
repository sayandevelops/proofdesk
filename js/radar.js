/* ============================================================
   NoResume Skill DNA Radar — Pure JS + Inline SVG
   Zero charting libraries, adapts cleanly to Dark/Light theme
   ============================================================ */

(function (global) {
  "use strict";

  function polarToXY(cx, cy, radius, angleRad) {
    return {
      x: cx + Math.cos(angleRad) * radius,
      y: cy + Math.sin(angleRad) * radius
    };
  }

  function buildPolygonPoints(values, axes, cx, cy, maxR) {
    const step = (Math.PI * 2) / axes.length;
    return axes
      .map((axis, i) => {
        const val = Math.max(0, Math.min(100, Number(values[axis] || 0))) / 100;
        const angle = -Math.PI / 2 + i * step;
        const p = polarToXY(cx, cy, maxR * val, angle);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(" ");
  }

  function renderSVG(userSkills, roleSkills, options) {
    const opts = Object.assign({ size: 256, showRole: true }, options);
    const axes = global.NoResumeSeed.SKILL_AXES;
    const size = opts.size;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.28;
    const step = (Math.PI * 2) / axes.length;

    // Concentric rings
    const rings = [0.25, 0.5, 0.75, 1]
      .map(scale => {
        const pts = axes
          .map((_, i) => {
            const p = polarToXY(cx, cy, maxR * scale, -Math.PI / 2 + i * step);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(" ");
        return `<polygon points="${pts}" fill="none" stroke="var(--radar-grid)" stroke-width="1" />`;
      })
      .join("");

    // Axis spokes + labels
    const spokesAndLabels = axes
      .map((axis, i) => {
        const angle = -Math.PI / 2 + i * step;
        const edge = polarToXY(cx, cy, maxR, angle);
        const labelPos = polarToXY(cx, cy, maxR + 18, angle);
        const anchor =
          Math.abs(labelPos.x - cx) < 10
            ? "middle"
            : labelPos.x > cx
            ? "start"
            : "end";
        const userVal = Math.round(userSkills[axis] || 0);
        return `
          <line x1="${cx}" y1="${cy}" x2="${edge.x.toFixed(1)}" y2="${edge.y.toFixed(1)}" stroke="var(--radar-grid)" stroke-width="1" />
          <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 4).toFixed(1)}"
            text-anchor="${anchor}"
            fill="var(--text-secondary)"
            font-size="11.5"
            font-weight="600"
            font-family="var(--font-sans)">${axis}</text>
          <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 17).toFixed(1)}"
            text-anchor="${anchor}"
            fill="var(--text-muted)"
            font-size="10"
            font-family="var(--font-mono)">${userVal}%</text>
        `;
      })
      .join("");

    // Role polygon (blue dashed)
    const roleLayer =
      opts.showRole && roleSkills
        ? `<polygon points="${buildPolygonPoints(roleSkills, axes, cx, cy, maxR)}"
             fill="var(--radar-role-fill)"
             stroke="var(--radar-role-stroke)"
             stroke-width="2"
             stroke-dasharray="5 3" />`
        : "";

    // User polygon (emerald solid)
    const userPoints = buildPolygonPoints(userSkills, axes, cx, cy, maxR);
    const userDots = axes
      .map((axis, i) => {
        const val = Math.max(0, Math.min(100, Number(userSkills[axis] || 0))) / 100;
        const p = polarToXY(cx, cy, maxR * val, -Math.PI / 2 + i * step);
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="var(--radar-user-stroke)" />`;
      })
      .join("");

    return `
      <svg width="${size}" height="${size}" viewBox="-14 -8 ${size + 28} ${size + 16}" style="max-width:100%; height:auto; overflow:visible;" role="img" aria-label="Skill DNA comparison radar chart">
        ${rings}
        ${spokesAndLabels}
        ${roleLayer}
        <polygon points="${userPoints}"
          fill="var(--radar-user-fill)"
          stroke="var(--radar-user-stroke)"
          stroke-width="2.2" />
        ${userDots}
      </svg>
    `;
  }

  global.NoResumeRadar = {
    renderSVG
  };
})(window);
