import React, { useEffect, useRef, useMemo } from 'react';
import { BASE_LAYOUT, PLOTLY_CONFIG } from '../constants/charts';

export default function Chart({ traces, layout }) {
  const ref = useRef(null);
  const plotted = useRef(false);

  const traceKey = useMemo(() => JSON.stringify(traces), [traces]);
  const layoutKey = useMemo(() => JSON.stringify(layout), [layout]);

  useEffect(() => {
    if (!ref.current || !window.Plotly) return;
    const fullLayout = { ...BASE_LAYOUT, ...layout };
    const el = ref.current;

    if (plotted.current) {
      window.Plotly.react(el, traces, fullLayout, PLOTLY_CONFIG);
    } else {
      window.Plotly.newPlot(el, traces, fullLayout, PLOTLY_CONFIG);
      plotted.current = true;
    }
  }, [traceKey, layoutKey, traces, layout]);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => {
      if (ref.current && window.Plotly) window.Plotly.Plots.resize(ref.current);
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => {
    if (ref.current && window.Plotly) {
      window.Plotly.purge(ref.current);
      plotted.current = false;
    }
  }, []);

  return (
    <div
      ref={ref}
      style={{ width: '100%', minHeight: layout?.height || 200 }}
    />
  );
}
