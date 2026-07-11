import React from 'react';

export type LayerVisibility = 'hidden' | 'active' | 'faded' | 'projected';

interface LayerGroupProps {
  visibility: LayerVisibility;
  children: React.ReactNode;
}

const OPACITY_MAP: Record<LayerVisibility, number> = {
  hidden: 0,
  active: 1,
  faded: 0.25,
  projected: 0.7,
};

export function LayerGroup({ visibility, children }: LayerGroupProps) {
  if (visibility === 'hidden') return null;

  return (
    <g
      opacity={OPACITY_MAP[visibility]}
      style={visibility === 'projected' ? { strokeDasharray: '6,3' } : undefined}
    >
      {children}
    </g>
  );
}
