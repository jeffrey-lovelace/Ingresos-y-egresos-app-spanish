import MissingRateNotice from "../components/MissingRateNotice";
import InfoCard from "../components/InfoCard";
import TrendChart from "../components/TrendChart";
import { useTheme } from "../hooks/useTheme";
import { formatMoney } from "../utils/currency";

export default function SuggestionsView({ rate, stats, displayCurrency, onGoToSettings }) {
  const { t, s } = useTheme();
  const { totals, budgetInDisplay, spendingPace, dominantCategory, categoryIncreases, history, showHistory, hasSuggestions } = stats;
  const money = (amount) => formatMoney(amount, displayCurrency);

  if (!rate) {
    return (
      <div style={s.column}>
        <MissingRateNotice onGoToSettings={onGoToSettings}>
          Configura el tipo de cambio para ver sugerencias sobre tus gastos.
        </MissingRateNotice>
      </div>
    );
  }

  if (!hasSuggestions && !showHistory) {
    return (
      <div style={s.column}>
        <div style={{ ...s.card, ...s.emptyState }}>
          Todavía no hay suficientes datos para generar sugerencias. Registra más gastos este mes y del mes anterior para ver comparaciones y proyecciones aquí.
        </div>
      </div>
    );
  }

  return (
    <div style={s.column}>
      {showHistory && <TrendChart history={history} />}

      {spendingPace && (
        <InfoCard icon="trendUp" title="Ritmo de gasto de este mes">
          Llevas gastado {money(totals.combined)} en {spendingPace.today} de {spendingPace.totalDays} días.
          Si sigues a este ritmo, terminarías el mes cerca de <strong style={{ ...s.tabular, color: t.text }}>{money(spendingPace.projection)}</strong>.
          {budgetInDisplay && spendingPace.projection > budgetInDisplay && (
            <span style={{ color: t.bad }}> Eso excedería tu presupuesto de {money(budgetInDisplay)}.</span>
          )}
          {budgetInDisplay && spendingPace.projection <= budgetInDisplay && (
            <span style={{ color: t.good }}> Vas dentro de tu presupuesto de {money(budgetInDisplay)}.</span>
          )}
        </InfoCard>
      )}

      {dominantCategory && (
        <InfoCard icon="alert" badgeBackground={t.warningSoft} badgeColor={t.warningText} title="Gasto concentrado en una categoría">
          <strong style={{ color: t.text }}>{dominantCategory.name}</strong> representa el {Math.round(dominantCategory.share * 100)}% de tu gasto este mes ({money(dominantCategory.total)}). Vale la pena revisar si hay algo que puedas ajustar ahí.
        </InfoCard>
      )}

      {categoryIncreases.map((c) => (
        <InfoCard key={c.id} icon="trendUp" badgeBackground={t.badSoft} badgeColor={t.bad} title={`Subió tu gasto en ${c.name}`}>
          Gastaste {money(c.current)} este mes en {c.name.toLowerCase()}, un <strong style={{ color: t.bad }}>{Math.round(c.change * 100)}% más</strong> que el mes pasado ({money(c.previous)}).
        </InfoCard>
      ))}
    </div>
  );
}
