import { useEffect, useState } from 'react';
import { financeChangedEvent } from '../lib/finance-events';
import { loadMonthLeftover } from '../lib/overview';

export function useMonthLeftover() {
  const [netCents, setNetCents] = useState<number>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const result = await loadMonthLeftover();

      if (cancelled) {
        return;
      }

      if (result.data !== undefined) {
        setNetCents(result.data);
      }

      setReady(true);
    }

    void refresh();
    window.addEventListener(financeChangedEvent, refresh);
    window.addEventListener('focus', refresh);

    return () => {
      cancelled = true;
      window.removeEventListener(financeChangedEvent, refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return { netCents, ready };
}
