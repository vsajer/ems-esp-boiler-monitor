export const consoleStyles = `
  :host { font-family: var(--paper-font-body1_-_font-family, "Segoe UI", system-ui, sans-serif); }
  main.console {
    --primary-text-color:#e8f1f5; --secondary-text-color:#a1b3bf;
    --primary-color:#5ce1c4; --card-background-color:#14212b; --divider-color:#2b414e;
    --console:#0c151d; --top:#16242e; --subsurface:#1a2c39;
    --amber:#f6ab62; --ice:#70c9ed;
    --plot-bg:#0d2028; --plot-room:#162c35; --plot-outline:#405a67; --plot-ink:#e7f2f4;
    --plot-surface:#466574; --plot-metal:#294451; --plot-cavity:#0a1a21; --plot-muted:#9cbdc3;
    --plot-warm:#f1a154; --plot-cool:#60bfdc; --plot-live:#62dfba;
    background:var(--console); color:var(--primary-text-color); max-width:none; min-width:0;
    padding:clamp(12px,2vw,29px); min-height:100vh; color-scheme:dark; container-type:inline-size;
  }
  main.console[data-skin="light"] {
    --primary-text-color:#1b3441; --secondary-text-color:#4f6974;
    --primary-color:#087866; --card-background-color:#fff; --divider-color:#ccdce0;
    --console:#eaf1f3; --top:#f4f8fa; --subsurface:#edf4f6;
    --amber:#a8481b; --ice:#166a9d;
    --plot-bg:#e8f1f3; --plot-room:#f4f9fa; --plot-outline:#91a9b5; --plot-ink:#263d49;
    --plot-surface:#f9fcff; --plot-metal:#d4e4ed; --plot-cavity:#edf5f7; --plot-muted:#698492;
    --plot-warm:#d78543; --plot-cool:#3689b2; --plot-live:#148673;
    color-scheme:light;
  }
  main.console.card-shell { min-height:0; }
  .console .topbar { background:var(--top); border:1px solid var(--divider-color);
    border-radius:14px; align-items:center; display:grid; grid-template-columns:auto minmax(0,1fr) auto;
    gap:clamp(10px,2vw,28px); padding:10px 12px; margin:0 0 19px; }
  .brand { display:flex; gap:9px; align-items:center; white-space:nowrap; font-size:.94rem; font-weight:750; }
  .brand-mark { display:grid; place-items:center; width:34px; height:34px; border-radius:10px;
    color:var(--primary-color); background:color-mix(in srgb,var(--primary-color) 13%,var(--top)); }
  .console svg.ui-icon { display:block; width:20px; height:20px; flex:none; }
  .console .topbar nav { display:flex; flex-wrap:nowrap; gap:4px; margin:0; min-width:0; }
  .topbar .control,.rail-nav .control { display:flex; align-items:center; justify-content:center; gap:7px; }
  .console .topbar .tab-button { background:transparent; color:var(--secondary-text-color); border-color:transparent; padding:7px 10px; white-space:nowrap; }
  .console .topbar .tab-button[aria-pressed=true],
  .console .rail-nav .control[aria-pressed=true] { border-color:var(--divider-color); background:var(--subsurface); color:var(--primary-text-color); }
  .top-actions { display:flex; align-items:center; gap:5px; }
  .console .icon-button { min-width:36px; min-height:36px; padding:6px; background:var(--subsurface); }
  .console .icon-button[aria-pressed=true] { border-color:var(--primary-color); color:var(--primary-color); }
  .console .overview-head { display:flex; justify-content:space-between; align-items:end;
    gap:10px 20px; margin:0 0 13px; flex-wrap:wrap; }
  .console h1 { font-size:clamp(1.6rem,3vw,2.4rem); line-height:1.04; letter-spacing:-.036em; margin:0 0 5px; }
  .overview-meta { display:flex; align-items:center; justify-content:flex-end; gap:8px; flex-wrap:wrap; }
  .console .status { background:none; padding:0; border:0; margin:0; display:block; }
  .console #status { display:flex; align-items:center; gap:6px; font-size:.78rem; min-height:25px; padding:4px 8px;
    border:1px solid var(--divider-color); background:var(--card-background-color); border-radius:30px; }
  .console #status:before { content:""; width:6px; height:6px; border-radius:50%; background:var(--primary-color); flex:none; }
  .console #status[data-level=warning]:before { background:var(--amber); }
  .demo-bar { margin:0 0 12px; border:1px solid var(--divider-color); background:var(--subsurface); border-radius:11px;
    padding:8px 11px; display:flex; align-items:center; gap:9px; flex-wrap:wrap; font-size:.81rem; }
  .demo-bar strong { display:flex; align-items:center; gap:6px; color:var(--primary-color); }
  .demo-bar label { display:flex; gap:5px; align-items:center; }
  .demo-bar select { min-height:31px; max-width:100%; }
  .boiler-dashboard { display:grid; gap:12px; min-width:0; }
  .metrics { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); gap:8px; }
  .metric { text-align:left; min-width:0; min-height:81px; border:1px solid var(--divider-color); color:inherit;
    background:var(--card-background-color); border-radius:11px; padding:10px; font:inherit; }
  button.metric:enabled { cursor:pointer; }
  button.metric:enabled:hover { border-color:var(--primary-color); }
  .metric-label { display:flex; align-items:center; justify-content:space-between; gap:4px; min-width:0;
    color:var(--secondary-text-color); font-weight:700; font-size:.66rem; letter-spacing:.075em; text-transform:uppercase; }
  .metric .ui-icon { width:14px!important; height:14px!important; opacity:.72; }
  .metric-value { display:block; margin-top:9px; font-size:clamp(1.02rem,1.8vw,1.65rem); line-height:1.1;
    font-weight:780; font-variant-numeric:tabular-nums; letter-spacing:-.028em; overflow-wrap:anywhere; }
  .metric-value.mode-value { font-size:clamp(.92rem,1.4vw,1.28rem); }
  .metric[data-tone=warm] .metric-value { color:var(--amber); }
  .metric[data-tone=cool] .metric-value { color:var(--ice); }
  .metric[data-tone=focus] .metric-value { color:var(--primary-color); }
  .thermal-console,.scene-card,.insight-card,.all-measurements { border:1px solid var(--divider-color);
    border-radius:13px; background:var(--card-background-color); min-width:0; padding:13px; }
  .console .card-title { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center;
    gap:6px 12px; margin:0 0 11px; }
  .console .card-title h2 { margin:0; font-size:1.02rem; letter-spacing:-.013em; }
  .card-title p { font-size:.76rem; margin-top:4px; }
  .tone { color:var(--primary-color); font-size:.72rem; font-weight:700; }
  .thermal-steps { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:9px; }
  .thermal-step { display:grid; grid-template-columns:auto minmax(0,1fr); align-items:center; gap:7px;
    position:relative; min-width:0; min-height:54px; padding:6px 8px; border-radius:9px; background:var(--subsurface); }
  .thermal-step:not(:last-child)::after { content:""; height:2px; position:absolute; width:9px; left:100%; background:var(--divider-color); }
  .thermal-step[data-live=true]::after { background:var(--primary-color); }
  .thermal-icon { width:35px; height:35px; display:grid; place-items:center; border-radius:50%;
    border:1px solid var(--divider-color); color:var(--secondary-text-color); }
  .thermal-step[data-live=true] .thermal-icon { color:var(--primary-color); border-color:var(--primary-color); }
  .thermal-name { font-size:.76rem; font-weight:720; white-space:normal; }
  .thermal-value { font-size:.71rem; margin-top:2px; color:var(--secondary-text-color); font-variant-numeric:tabular-nums; }
  .dashboard-grid { display:grid; grid-template-columns:minmax(0,3.4fr) minmax(234px,1fr); gap:12px; align-items:start; }
  .scene-card { padding:10px; }
  .scene-card .card-title { padding:2px 3px 0; }
  .legend { display:flex; gap:8px; flex-wrap:wrap; font-size:.71rem; color:var(--secondary-text-color); }
  .legend span { display:flex; align-items:center; gap:5px; white-space:nowrap; }
  .legend span:before { content:""; width:12px; height:3px; border-radius:3px; background:#f38a44; }
  .legend span:nth-child(2):before { background:#42a9d8; }
  .legend span:nth-child(3):before { background:#cb7a68; }
  .insight-card .card-title { align-items:start; }
  .rail-nav { display:grid; grid-template-columns:1fr 1fr; gap:5px; margin-bottom:11px; }
  .rail-nav .control { font-size:.76rem; min-height:32px; }
  .insight-notes { display:grid; gap:7px; }
  .insight-note,.device-note { border-left:3px solid var(--ice); background:var(--subsurface); border-radius:8px;
    padding:9px 10px; overflow-wrap:anywhere; }
  .insight-note[data-tone=warm] { border-left-color:var(--amber); }
  .insight-note[data-tone=focus] { border-left-color:var(--primary-color); }
  .insight-note strong,.device-note strong { font-size:.82rem; display:block; margin-bottom:4px; }
  .insight-note p,.device-note p { font-size:.75rem; line-height:1.38; }
  .device-note { margin:9px 0 0; border-left-color:var(--primary-color); }
  .device-note .control { margin-top:7px; font-size:.74rem; }
  .all-measurements summary { font-size:.9rem; font-weight:700; cursor:pointer; }
  .all-measurements .groups { margin-top:12px; }
  #view-schema { min-width:0; }
  main.console :is(.schema-tools,.schema-fields):not(:empty) { padding:10px; border-radius:11px;
    border:1px solid var(--divider-color); background:var(--top); }
  .console .schema-stage-tools { align-items:center; color:var(--secondary-text-color); }
  .console .schema-stage-tools .control[aria-pressed=true] { color:var(--primary-color); }
  .console .schema-stage-tools span { min-width:37px; text-align:center; font-size:.76rem; }
  main.console:fullscreen { overflow:auto; }
  @container(max-width:1060px) {
    .metrics { grid-template-columns:repeat(4,minmax(0,1fr)); }
    .metric { min-height:71px; }
  }
  @container(max-width:780px) {
    .dashboard-grid { grid-template-columns:minmax(0,1fr); }
    .console .topbar { gap:8px; padding:8px; margin-bottom:13px; }
    .console .topbar .tab-button { padding:6px 7px; }
    .topbar .tab-button span { display:none; }
    .thermal-steps { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .thermal-step:nth-child(2)::after { display:none; }
  }
  @container(max-width:460px) {
    .brand span:not(.brand-mark) { display:none; }
    .metric { padding:7px; min-height:63px; }
    .metric-label { font-size:.57rem; letter-spacing:.03em; }
    .metric .ui-icon { display:none!important; }
    .metric-value { font-size:.99rem; }
    .overview-meta { justify-content:flex-start; }
    .demo-bar { align-items:flex-start; }
    .demo-bar label { font-size:.74rem; }
    .scene-card { padding:7px; }
    .scene-card .schema-drawing { min-width:0; }
    .console :is(.schema-tools,.schema-fields) label { flex:1 1 9rem; }
    .console .schema-stage-tools { justify-content:flex-start; }
  }
  @container(max-width:365px) {
    .console .topbar { gap:5px; padding:6px; }
    .console .icon-button { min-width:31px; min-height:32px; padding:4px; }
    .top-actions { gap:3px; }
    .console .topbar nav { gap:1px; }
    .console .topbar .tab-button { padding:5px; }
  }
`;
