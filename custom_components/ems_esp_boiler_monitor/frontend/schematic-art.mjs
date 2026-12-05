/** Original technical drawings for the gas-boiler schematic. */

const OUTLINE = 'stroke="var(--plot-outline)" stroke-width="1.5"';
const METAL = 'fill="var(--plot-metal)" ' + OUTLINE;
const SURFACE = 'fill="var(--plot-surface)" ' + OUTLINE;
const CAVITY = 'fill="var(--plot-cavity)"';
const CALID = 'fill="var(--plot-warm)"';
const BLUE = 'fill="var(--plot-cool)"';
const TEAL = 'fill="var(--plot-live)"';
const FLAME = 'M0 10C-8 7-9 1-3-7c0 4 2 6 3 6C3-5 5-9 4-13c8 7 11 15 5 21C7 10 3 11 0 10z';

const FACE = {
  boiler: '<rect x="-47" y="-35" width="94" height="66" rx="8" ' + METAL + '/>'
    + '<rect x="-41" y="-30" width="82" height="53" rx="5" ' + SURFACE + '/>'
    + '<path d="M-26 31v7m16-7v7m20-7v7m16-7v7" stroke="var(--plot-outline)" stroke-width="5"/>'
    + '<rect x="-27" y="-22" width="54" height="14" rx="3" ' + CAVITY + '/>'
    + '<circle cx="-19" cy="-15" r="2.4" class="device-led" ' + TEAL + '/>'
    + '<path d="M-12-15h22" stroke="var(--plot-muted)" stroke-width="2" stroke-linecap="round"/>'
    + '<path class="device-flame" d="' + FLAME + '" transform="translate(-2 9) scale(.67)" ' + CALID + '/>'
    + '<path d="M-32 19h64" stroke="var(--plot-outline)" opacity=".55"/>',
  radiator: '<rect x="-57" y="-28" width="114" height="54" rx="6" ' + METAL + '/>'
    + '<path d="M-63-14h7m112 27h7M-42 26v9m84-9v9" stroke="var(--plot-outline)" stroke-width="5" stroke-linecap="round"/>'
    + Array.from({ length: 10 }, (_, n) =>
      '<rect class="radiator-fin" x="' + (-50 + n * 10.1) + '" y="-22" width="7" height="42" rx="2" ' + SURFACE + '/>'
    ).join(""),
  floor: '<path d="M-52 -21H27l26 14-9 29H-36l-17-12z" ' + METAL + '/>'
    + '<path d="M-44 10H32q8 0 8-7t-8-7h-64q-6 0-6-5t7-5h61" fill="none" stroke="var(--plot-warm)" stroke-width="3" stroke-linecap="round"/>',
  pump: '<path d="M-62 0h124" stroke="var(--plot-outline)" stroke-width="12" stroke-linecap="round"/>'
    + '<circle r="30" ' + METAL + '/><circle r="23" ' + CAVITY + ' stroke="var(--plot-outline)"/>'
    + '<g class="device-rotor" ' + TEAL + '><path d="M0-15c8 0 11 10 4 14L0 0zM13 8c-5 7-14 3-13-4V0zM-13 8c-4-7 1-14 8-12l5 4z"/><circle r="4"/></g>',
  tank: '<rect x="-32" y="-34" width="64" height="68" rx="19" ' + METAL + '/>'
    + '<rect x="-27" y="-29" width="54" height="58" rx="15" class="tank-water" ' + CALID + ' opacity=".64"/>'
    + '<path d="M-21-9h42m-42 13h42m-40 12h38" stroke="var(--plot-surface)" opacity=".78" stroke-width="2"/>'
    + '<path d="M32-15h13m-13 29h13" stroke="var(--plot-outline)" stroke-width="6" stroke-linecap="round"/>',
  tap: '<path d="M-63-4h30" stroke="var(--plot-outline)" stroke-width="8" stroke-linecap="round"/>'
    + '<path d="M-34-10h18v-8h14v8h21a13 13 0 0 1 13 13v11H19V5H-34z" ' + METAL + '/>'
    + '<path d="M-21-19h26" stroke="var(--plot-outline)" stroke-width="5" stroke-linecap="round"/>'
    + '<path class="tap-droplet" d="M26 18c-2 4-6 7-6 11a6 6 0 0 0 12 0c0-4-4-7-6-11z" ' + BLUE + '/>',
  cold: '<path d="M0-38v20" stroke="var(--plot-cool)" stroke-width="7" stroke-linecap="round"/>'
    + '<rect x="-40" y="-19" width="80" height="40" rx="9" ' + METAL + '/>'
    + '<path d="M0-12c-5 8-10 12-10 17a10 10 0 1 0 20 0c0-5-5-9-10-17z" ' + BLUE + '/>'
    + '<path d="M-21 0h-11m64 0H21" stroke="var(--plot-cool)" stroke-width="3" stroke-linecap="round"/>',
  filter: '<path d="M-62 0h124" stroke="var(--plot-outline)" stroke-width="11" stroke-linecap="round"/>'
    + '<path d="M-25-24h50v25L11 24h-22L-25 1z" ' + METAL + '/>'
    + '<path d="M-15-16h30m-25 8h20m-16 8H6" stroke="var(--plot-muted)" stroke-width="2"/>',
  expansion: '<ellipse rx="25" ry="31" ' + METAL + '/>'
    + '<path d="M-20 1h40a20 23 0 0 1-40 0z" ' + CALID + ' opacity=".82"/>'
    + '<path d="M0-37v8" stroke="var(--plot-outline)" stroke-width="6" stroke-linecap="round"/>',
  mixer: '<path d="M-48 0h96M0 0v34" stroke="var(--plot-outline)" stroke-width="9" stroke-linecap="round"/>'
    + '<circle r="23" ' + METAL + '/><path d="m-12-9 24 18m0-18L-12 9" stroke="var(--plot-live)" stroke-width="4"/>',
  junction: '<path d="M-29 0h58M0-29v58" stroke="var(--plot-outline)" stroke-width="8" stroke-linecap="round"/>'
    + '<circle r="13" ' + SURFACE + '/><circle r="5" ' + TEAL + '/>',
  meter: '<circle r="28" ' + METAL + '/><circle r="22" ' + CAVITY + '/>'
    + '<path d="M-14 5a14 14 0 0 1 28 0M0 4l8-10" fill="none" stroke="var(--plot-live)" stroke-width="2.7" stroke-linecap="round"/>',
  label: '<path d="M-45 0h90" stroke="var(--plot-outline)" stroke-width="1.5" stroke-dasharray="4 4"/>',
};

export function renderEquipment(group, type, glowing, depth) {
  if (!Object.hasOwn(FACE, type)) return;
  group.setAttribute("class", "equipment" + (glowing ? " live" : "") + (depth ? " depth" : ""));
  group.innerHTML = FACE[type];
}
