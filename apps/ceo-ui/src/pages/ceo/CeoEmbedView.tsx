import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ApplicationDetail from '@/pages/applications/detail/page';
import { CeoRouteProvider } from '@/lib/CeoRouteContext';
import type { CeoViewDef } from '@/lib/ceoViews';

type Props = {
  view: CeoViewDef;
  /** Default tab when URL has no ?tab= */
  defaultTab?: 'dashboard' | 'records';
};

/**
 * Separate CEO view at a stable short URL (/techhelpdesk, /travel, /project, /lead, /p2p, …).
 * Renders the same ApplicationDetail embed shell as NE; keeps the short path in the address bar.
 */
export default function CeoEmbedView({ view, defaultTab = 'dashboard' }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    let changed = false;
    if (next.get('embed') !== '1') {
      next.set('embed', '1');
      changed = true;
    }
    if (next.get('mirror') !== '1') {
      next.set('mirror', '1');
      changed = true;
    }
    if (!next.get('tab')) {
      next.set('tab', defaultTab);
      changed = true;
    }
    if (changed) setSearchParams(next, { replace: true });
  }, [defaultTab, searchParams, setSearchParams]);

  return (
    <CeoRouteProvider routeApplicationId={view.routeApplicationId}>
      <ApplicationDetail />
    </CeoRouteProvider>
  );
}
