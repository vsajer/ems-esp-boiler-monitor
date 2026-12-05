/** Original technical drawings for the gas-boiler schematic. */

const OUTLINE = 'stroke="var(--plot-outline)" stroke-width="1.5"';
const METAL = 'fill="var(--plot-metal)" ' + OUTLINE;
const SURFACE = 'fill="var(--plot-surface)" ' + OUTLINE;
const CAVITY = 'fill="var(--plot-cavity)"';
const CALID = 'fill="var(--plot-warm)"';
const BLUE = 'fill="var(--plot-cool)"';
const TEAL = 'fill="var(--plot-live)"';
const FLAME = 'M0 10C-8 7-9 1-3-7c0 4 2 6 3 6C3-5 5-9 4-13c8 7 11 15 5 21C7 10 3 11 0 10z';
const WARM = "var(--plot-warm)";
const COOL = "var(--plot-cool)";
const GAS = "#d9b056";
const FLUE = "var(--plot-muted)";
const TANK_WATER_PORTS = {
  right: [56, -16, 35, -16, "Výstup teplé vody", WARM],
  bottomLeft: [-18, 53, -18, 41, "Vstup studené vody", COOL],
};
const TANK_COIL_PORTS = {
  top: [-20, -54, -20, -41, "Vstup topné vody do spirály", WARM],
  left: [-56, 9, -35, 9, "Zpátečka ze spirály", COOL],
};

export const LEGACY_PORT_OFFSETS = {
  top: [0, -38], right: [63, 0], bottom: [0, 38], left: [-63, 0],
  bottomLeft: [-31.5, 38], bottomRight: [31.5, 38],
  gas: [0, 38], flue: [0, -38],
};

// Each stub is drawn from the device wall to the same point used by the editor.
export const EQUIPMENT_PORTS = {
  boiler: {
    top: [-29, -63, -29, -46, "Výstup topení", WARM],
    right: [63, 0, 57, 0, "Zpátečka topení", COOL],
    bottomLeft: [-29, 54, -29, 44, "Studená voda / výstup k zásobníku", COOL],
    bottomRight: [27, 54, 27, 44, "Teplá voda / zpátečka zásobníku", WARM],
    gas: [0, 54, 0, 44, "Přívod plynu", GAS],
    flue: [-44, -63, -44, -46, "Odvod spalin", FLUE],
  },
  pump: {
    left: [-63, 0, -31, 0, "Vstup čerpadla", WARM],
    right: [63, 0, 31, 0, "Výstup čerpadla", WARM],
  },
  filter: {
    left: [-63, 0, -28, 0, "Výstup filtru", COOL],
    right: [63, 0, 28, 0, "Vstup filtru", COOL],
  },
  radiator: {
    left: [-67, -15, -56, -15, "Vlevo nahoře"],
    right: [67, -15, 56, -15, "Vpravo nahoře"],
    bottomLeft: [-67, 14, -56, 14, "Vlevo dole"],
    bottomRight: [67, 14, 56, 14, "Vpravo dole"],
    bottom: [0, 39, 0, 25, "Dole uprostřed"],
  },
  floor: {
    left: [-63, -14, -48, -14, "Výstup do podlahy", WARM],
    bottom: [0, 38, 0, 21, "Zpátečka podlahy", COOL],
  },
  tank: { ...TANK_COIL_PORTS, ...TANK_WATER_PORTS },
  tankElectric: TANK_WATER_PORTS,
  tankHybrid: { ...TANK_COIL_PORTS, ...TANK_WATER_PORTS },
  tap: { left: [-63, -4, -33, -4, "Přívod teplé vody", WARM] },
  cold: {
    top: [0, -38, 0, -18, "Vývod nahoru", COOL],
    right: [63, 0, 40, 0, "Vývod vpravo", COOL],
  },
  mixer: {
    left: [-63, 0, -23, 0, "Vstup topení", WARM],
    right: [63, 0, 23, 0, "Smíšený výstup", WARM],
    bottom: [0, 38, 0, 23, "Vstup zpátečky", COOL],
  },
  expansion: { top: [0, -43, 0, -30, "Připojení k okruhu", COOL] },
  junction: {
    top: [0, -38, 0, -10, "Horní větev"],
    right: [63, 0, 10, 0, "Pravá větev"],
    bottom: [0, 38, 0, 10, "Dolní větev"],
    left: [-63, 0, -10, 0, "Levá větev"],
  },
  meter: {
    left: [-63, 0, -28, 0, "Vstup měřidla"],
    right: [63, 0, 28, 0, "Výstup měřidla"],
  },
  waterMeter: {
    left: [-63, 0, -32, 0, "Vstup vody"], right: [63, 0, 32, 0, "Výstup vody"],
  },
  gasMeter: {
    left: [-63, 0, -39, 0, "Vstup plynu"], right: [63, 0, 39, 0, "Výstup plynu"],
  },
  shutoff: {
    left: [-63, 0, -25, 0, "Vstup uzávěru"], right: [63, 0, 25, 0, "Výstup uzávěru"],
  },
  chimney: { bottom: [0, 40, 0, 20, "Vstup spalin", FLUE] },
};

const STROKE = ' fill="none" stroke-linecap="round" stroke-linejoin="round"';
const line = (shape, color, width, extra = "") => '<path d="' + shape + '"' + STROKE
  + ' stroke="' + color + '" stroke-width="' + width + '" ' + extra + '/>';

const TANK_BODY = '<rect x="-36" y="-42" width="72" height="84" rx="19" ' + METAL + '/>'
  + '<rect x="-30" y="-36" width="60" height="72" rx="15" class="tank-water" ' + CALID + ' opacity=".40"/>'
  + line("M-18 42v-11h35", COOL, 3)
  + line("M35-16H29v-14h-9", WARM, 3);
const WATER_COIL = "M-20-42v23h39q7 0 7 5t-7 5h-36q-6 0-6 4t6 4h35q6 0 6 5t-6 5h-53";
const WATER_HEATER = line(WATER_COIL, WARM, 5) + line(WATER_COIL, "#fff3d4", 1.4);
const ELECTRIC_HEATER = '<g class="electric-heater">'
  + line("M-29 22h8l6-8 7 13 7-13 7 13 7-13 7 8h9", GAS, 2.8)
  + '<circle cx="-29" cy="22" r="2.8" fill="' + GAS + '"/><circle cx="29" cy="22" r="2.8" fill="' + GAS + '"/></g>';

const FACE = {
  boiler: '<rect x="-57" y="-47" width="114" height="92" rx="11" ' + METAL + '/>'
    + '<rect x="-49" y="-39" width="98" height="75" rx="7" ' + CAVITY + '/>'
    + line("M-44-46v12l9 9h18v17", FLUE, 6)
    + line("M-29-47v28h43q7 0 7 4t-7 4h-42q-6 0-6 4t6 4h66V0h19", WARM, 3.2)
    + line("M34-3h4V0h19M38 0v32H27v12M-29 44V20h-13v-9", COOL, 3)
    + line("M0 44v-17h-17v-6", GAS, 3)
    + '<rect x="-32" y="12" width="48" height="11" rx="3" ' + SURFACE + '/>'
    + line("M-26 17h36", GAS, 2.8, 'stroke-dasharray="2 4"')
    + [-23, -10, 3].map((x) => '<path class="device-flame" d="' + FLAME
      + '" transform="translate(' + x + ' 11) scale(.46)" ' + CALID + '/>').join("")
    + '<circle cx="36" cy="21" r="7" ' + SURFACE + '/>'
    + line("M32 23l7-2-4-4z", COOL, 1.4)
    + '<circle cx="43" cy="-34" r="2.6" class="device-led" ' + TEAL + '/>',
  radiator: '<rect x="-57" y="-28" width="114" height="54" rx="6" ' + METAL + '/>'
    + line("M-42 26v9m84-9v9", "var(--plot-outline)", 4)
    + Array.from({ length: 10 }, (_, n) =>
      '<rect class="radiator-fin" x="' + (-50 + n * 10.1) + '" y="-22" width="7" height="42" rx="2" ' + SURFACE + '/>'
    ).join(""),
  floor: '<path d="M-52 -21H27l26 14-9 29H-36l-17-12z" ' + METAL + '/>'
    + '<path d="M-44 10H32q8 0 8-7t-8-7h-64q-6 0-6-5t7-5h61" fill="none" stroke="var(--plot-warm)" stroke-width="3" stroke-linecap="round"/>',
  pump: '<circle r="31" ' + METAL + '/><circle r="24" ' + CAVITY + OUTLINE + '/>'
    + '<circle r="19" fill="none" ' + OUTLINE + '/>'
    + '<g class="device-rotor" ' + TEAL + '><path d="M0-15c8 0 11 10 4 14L0 0zM13 8c-5 7-14 3-13-4V0zM-13 8c-4-7 1-14 8-12l5 4z"/><circle r="4"/></g>'
    + line("M-45 0h9m-3-3 3 3-3 3M36 0h9m-3-3 3 3-3 3", "var(--plot-cavity)", 1.5),
  tank: TANK_BODY + WATER_HEATER,
  tankElectric: TANK_BODY + ELECTRIC_HEATER,
  tankHybrid: TANK_BODY + WATER_HEATER + ELECTRIC_HEATER,
  tap: '<path d="M-34-10h18v-8h14v8h21a13 13 0 0 1 13 13v11H19V5H-34z" ' + METAL + '/>'
    + '<path d="M-21-19h26" stroke="var(--plot-outline)" stroke-width="5" stroke-linecap="round"/>'
    + '<path class="tap-droplet" d="M26 18c-2 4-6 7-6 11a6 6 0 0 0 12 0c0-4-4-7-6-11z" ' + BLUE + '/>',
  cold: '<rect x="-40" y="-19" width="80" height="40" rx="9" ' + METAL + '/>'
    + '<path d="M0-12c-5 8-10 12-10 17a10 10 0 1 0 20 0c0-5-5-9-10-17z" ' + BLUE + '/>'
    + '<path d="M-21 0h-11m64 0H21" stroke="var(--plot-cool)" stroke-width="3" stroke-linecap="round"/>',
  filter: '<path d="M-28-21h56v27L13 28h-26L-28 6z" ' + METAL + '/>'
    + '<path d="M-20-13h40v15L10 19h-20L-20 2z" ' + CAVITY + '/>'
    + line("M-20-7h40m-40 6h40M-17 5h34M-14 11h28M-12 17h24M-12-13v31m6-31v32m6-32v32m6-32v32m6-32v31", "var(--plot-muted)", 1)
    + line("M-30-21h60M-9 28h18v6H-9z", "var(--plot-outline)", 4),
  expansion: '<ellipse rx="25" ry="31" ' + METAL + '/>'
    + '<path d="M-20 1h40a20 23 0 0 1-40 0z" ' + CALID + ' opacity=".82"/>',
  mixer: '<circle r="23" ' + METAL + '/><path d="m-12-9 24 18m0-18L-12 9" stroke="var(--plot-live)" stroke-width="4"/>',
  junction: '<circle r="13" ' + SURFACE + '/><circle r="5" ' + TEAL + '/>',
  meter: '<circle r="28" ' + METAL + '/><circle r="22" ' + CAVITY + '/>'
    + '<path d="M-14 5a14 14 0 0 1 28 0M0 4l8-10" fill="none" stroke="var(--plot-live)" stroke-width="2.7" stroke-linecap="round"/>',
  waterMeter: '<circle r="33" ' + METAL + '/><circle r="26" ' + CAVITY + OUTLINE + '/>'
    + '<rect x="-20" y="-15" width="40" height="13" rx="3" ' + SURFACE + '/>'
    + line("M-14-9h28", COOL, 5, 'stroke-dasharray="3 4"')
    + '<path d="M0 0c-3 5-7 9-7 14a7 7 0 0 0 14 0c0-5-4-9-7-14z" ' + BLUE + '/>',
  gasMeter: '<rect x="-40" y="-27" width="80" height="54" rx="12" ' + METAL + '/>'
    + '<rect x="-27" y="-16" width="54" height="15" rx="3" ' + CAVITY + '/>'
    + line("M-20-9h40", GAS, 6, 'stroke-dasharray="4 4"')
    + '<path d="' + FLAME + '" transform="translate(-1 12) scale(.63)" fill="' + GAS + '"/>'
    + line("M-28 15h13m30 0h13", FLUE, 2),
  shutoff: '<path d="M-25-13 25 13V-13L-25 13z" ' + METAL + '/>'
    + '<circle r="12" ' + SURFACE + '/>'
    + line("M0-12v-13", FLUE, 5)
    + '<g class="valve-handle">' + line("M-14-25H14", "var(--plot-live)", 7) + '</g>',
  label: '<path d="M-45 0h90" stroke="var(--plot-outline)" stroke-width="1.5" stroke-dasharray="4 4"/>',
  chimney: '<rect x="-20" y="-16" width="40" height="39" rx="5" ' + METAL + '/>'
    + '<rect x="-26" y="-24" width="52" height="10" rx="3" ' + SURFACE + '/>'
    + line("M-10-7H10m-20 7H10m-20 7H10", FLUE, 2.3)
    + line("M-14-26q-7-10 0-17t-1-12m15 26q7-11 0-19t0-13m14 33q-5-7 0-12",
      FLUE, 3.3, 'class="flue-plume"'),
};

export function renderEquipment(group, type, glowing, depth, connected) {
  if (!Object.hasOwn(FACE, type)) return;
  group.setAttribute("class", "equipment" + (glowing ? " live" : "") + (depth ? " depth" : ""));
  const ports = { ...EQUIPMENT_PORTS[type] };
  for (const side of connected.keys()) {
    if (ports[side]) continue;
    const [x, y] = LEGACY_PORT_OFFSETS[side];
    ports[side] = [x, y, x * .25, y * .25];
  }
  const stubs = Object.entries(ports).flatMap(([side, [x, y, insideX, insideY]]) => {
    const shape = "M" + insideX + " " + insideY + "L" + x + " " + y;
    return [line(shape, "var(--plot-outline)", 9), line(shape, connected.get(side) || FLUE, 4)];
  });
  group.innerHTML = stubs.join("") + FACE[type];
}
