import { useTheme } from "../hooks/useTheme";
import { formatMoney, currencySymbol, userLocale } from "../utils/currency";

const RADIUS = 62;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SEGMENT_GAP = 2;

/** Donut chart + legend of the month's spending per category. */
export default function CategoryBreakdown({ byCategory, displayCurrency }) {
  const { t, s, categoryColor } = useTheme();
  const total = byCategory.reduce((sum, c) => sum + c.total, 0);

  // Precompute each segment's start offset (fraction of the full circle)
  const segments = byCategory.reduce((acc, c) => {
    const prev = acc[acc.length - 1];
    const start = prev ? prev.start + prev.fraction : 0;
    return [...acc, { ...c, fraction: c.total / total, start }];
  }, []);

  return (
    <div style={s.card}>
      <div style={{ ...s.label, marginBottom: 18 }}>Desglose por categoría</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "center" }}>
        <svg width="150" height="150" viewBox="0 0 160 160" role="img" aria-label="Gráfico de gastos por categoría">
          <circle cx="80" cy="80" r={RADIUS} fill="none" stroke={t.grid} strokeWidth="20" />
          {segments.map((seg) => (
            <circle
              key={seg.id}
              cx="80" cy="80" r={RADIUS} fill="none"
              stroke={categoryColor(seg.color)} strokeWidth="20"
              strokeDasharray={`${Math.max(seg.fraction * CIRCUMFERENCE - SEGMENT_GAP, 0.5)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-seg.start * CIRCUMFERENCE}
              transform="rotate(-90 80 80)"
              strokeLinecap="butt"
              style={{ transition: "stroke-dasharray 0.4s ease" }}
            />
          ))}
          <text x="80" y="76" textAnchor="middle" fill={t.text} fontSize="13" fontFamily={t.sans} fontWeight="700">
            {currencySymbol(displayCurrency)}
          </text>
          <text x="80" y="94" textAnchor="middle" fill={t.textMuted} fontSize="11" fontFamily={t.sans} style={s.tabular}>
            {total.toLocaleString(userLocale, { maximumFractionDigits: 0 })}
          </text>
        </svg>
        <div style={{ flex: 1, minWidth: 220 }}>
          {segments.map((seg) => (
            <div key={seg.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 11 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: categoryColor(seg.color), flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 14 }}>{seg.name}</span>
              <span style={{ ...s.tabular, fontSize: 13.5, fontWeight: 600 }}>{formatMoney(seg.total, displayCurrency)}</span>
              <span style={{ ...s.tabular, fontSize: 11.5, color: t.textMuted, width: 38, textAlign: "right" }}>
                {Math.round(seg.fraction * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
