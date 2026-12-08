import { useState, useCallback } from "react";
import { todayISO } from "../utils/dates";
import { generateId } from "../utils/storage";

const emptyForm = (currency, categoryId) => ({
  name: "", amount: "", currency, categoryId, date: todayISO(), recurring: false,
});

/** Add/edit expense form state and its save/edit/cancel actions. */
export function useExpenseForm({ categories, localCurrency, setExpenses }) {
  const defaultCategoryId = categories[0]?.id || "otros";
  const [form, setForm] = useState(() => emptyForm(localCurrency, defaultCategoryId));
  const [editingId, setEditingId] = useState(null);

  const setField = useCallback((field, value) => setForm((f) => ({ ...f, [field]: value })), []);

  const isAmountValid = parseFloat(form.amount) > 0;

  const save = () => {
    const amount = parseFloat(form.amount);
    if (!(amount > 0)) return;
    const category = categories.find((c) => c.id === form.categoryId) || categories[0];
    const fields = {
      name: form.name.trim() || category.name,
      amount,
      currency: form.currency,
      categoryId: form.categoryId,
      date: form.date,
    };

    if (editingId) {
      setExpenses((list) => list.map((e) => (e.id === editingId ? { ...e, ...fields } : e)));
      setEditingId(null);
    } else {
      setExpenses((list) => [...list, {
        id: generateId(),
        ...fields,
        recurring: form.recurring,
        seriesId: form.recurring ? generateId("serie_") : null,
      }]);
    }
    setForm((f) => ({ ...f, name: "", amount: "", recurring: false }));
  };

  const startEditing = (expense) => {
    setEditingId(expense.id);
    setForm((f) => ({
      ...f,
      name: expense.name,
      amount: String(expense.amount),
      currency: expense.currency,
      categoryId: expense.categoryId,
      date: expense.date,
    }));
  };

  const cancelEditing = () => {
    setEditingId(null);
    setForm(emptyForm(localCurrency, defaultCategoryId));
  };

  return { form, setField, isAmountValid, editingId, save, startEditing, cancelEditing };
}
