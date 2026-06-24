export const PAL = [
  '#3266ad','#1D9E75','#D85A30','#D4537E','#888780',
  '#534AB7','#BA7517','#639922','#E24B4A','#0F6E56',
  '#993C1D','#185FA5','#854F0B','#072C53','#3B6D11',
  '#A32D2D','#72243E','#639922',
];

export const BLUE   = '#3266ad';
export const GREEN  = '#1D9E75';
export const ORANGE = '#D85A30';

export const BASE_LAYOUT = {
  paper_bgcolor: 'transparent',
  plot_bgcolor:  'transparent',
  font: { family: 'Inter, sans-serif', color: '#8b949e', size: 10 },
  hoverlabel: {
    bgcolor: '#1e2432',
    bordercolor: 'rgba(255,255,255,0.12)',
    font: { family: 'Inter, sans-serif', size: 11, color: '#e6edf3' },
  },
  xaxis: {
    gridcolor: 'rgba(150,150,150,0.1)',
    linecolor: 'rgba(150,150,150,0.15)',
    zerolinecolor: 'rgba(150,150,150,0.15)',
    tickfont: { size: 10, color: '#8b949e' },
  },
  yaxis: {
    gridcolor: 'rgba(150,150,150,0.1)',
    linecolor: 'rgba(150,150,150,0.15)',
    zerolinecolor: 'rgba(150,150,150,0.15)',
    tickfont: { size: 10, color: '#8b949e' },
  },
};

export const PLOTLY_CONFIG = {
  responsive: true,
  displaylogo: false,
  displayModeBar: true,
  modeBarButtonsToRemove: ['select2d','lasso2d','autoScale2d','resetScale2d'],
};
