export const financeChangedEvent = 'domo-finance-changed';

export function notifyFinanceChanged() {
  window.dispatchEvent(new Event(financeChangedEvent));
}
