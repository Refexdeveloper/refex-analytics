import { createContext, useContext, type ReactNode } from 'react';

/** When set, ApplicationDetail uses this route id instead of /applications/:id. */
const CeoRouteApplicationIdContext = createContext<string | null>(null);

export function CeoRouteProvider({
  routeApplicationId,
  children,
}: {
  routeApplicationId: string;
  children: ReactNode;
}) {
  return (
    <CeoRouteApplicationIdContext.Provider value={routeApplicationId}>
      {children}
    </CeoRouteApplicationIdContext.Provider>
  );
}

export function useCeoRouteApplicationId(): string | null {
  return useContext(CeoRouteApplicationIdContext);
}
