// Prompt do generatora obrazów (np. ChatGPT): fotorealistyczna wizualizacja na podstawie zrzutów PNG z konfiguratora.
import { GLASS_MOUNTS, GLASS_TINTS, GLASS_TOPS, RISER_FINISHES, SHAPE_LABEL, STEEL_PRESETS, STEP_STYLES, railingSpec, stepStyleOf, structureMaterial, structureSpec, woodSpec } from './catalog';
import { ledModeOf, LED_MODES } from './led';
import type { Config, Solved } from './types';

const cm = (m: number) => String(Math.round(m * 1000) / 10).replace('.', ',');

export function aiPrompt(c: Config, s: Solved): string {
  const spiral = c.stairs.shape === 'S';
  const mat = structureMaterial(c.structure.type);
  const wood = woodSpec(c.treads.wood).label.toLowerCase();
  const steel = (STEEL_PRESETS.find((p) => p.key === c.steel.preset)?.label ?? `kolor ${c.steel.color}`).toLowerCase();
  const style = STEP_STYLES.find((x) => x.key === stepStyleOf(c))!.label.toLowerCase();
  const r = c.railing;
  const lines: string[] = [];
  lines.push('Załączam zrzuty ekranu z konfiguratora 3D schodów (ten sam projekt z kilku ujęć). Wygeneruj na ich podstawie fotorealistyczną wizualizację wnętrza — jak profesjonalne zdjęcie architektoniczne gotowych, prawdziwych schodów.');
  lines.push('');
  lines.push('ZACHOWAJ DOKŁADNIE (to projekt do wykonania, nie inspiracja):');
  lines.push(`- układ: ${SHAPE_LABEL[c.stairs.shape].toLowerCase()}${!spiral && c.stairs.shape !== 'I' ? `, skręt ${c.stairs.turn === 'left' ? 'w lewo' : 'w prawo'}${s.layout.winder ? ', stopnie zabiegowe w zakręcie' : ', ze spocznikiem'}` : ''};`);
  lines.push(`- liczba stopni: ${s.calc.risers} (wysokość stopnia ${cm(s.calc.rise)} cm, głębokość stopnicy ${cm(s.calc.treadDepth)} cm), wysokość kondygnacji ${cm(c.room.height)} cm, szerokość biegu ${cm(spiral ? s.calc.spiral!.treadWidth : c.stairs.width)} cm;`);
  lines.push('- proporcje, kąt nachylenia, położenie względem ścian i stropu, kierunek wejścia i wyjścia — dokładnie jak na zrzutach; nie dodawaj ani nie usuwaj stopni, biegów ani balustrad.');
  lines.push('');
  lines.push('MATERIAŁY:');
  if (spiral) lines.push(`- konstrukcja: stalowa kolumna centralna, stal: ${steel};`);
  else if (mat === 'concrete') lines.push(`- konstrukcja: monolityczna płyta żelbetowa, ${c.structure.concreteFinish === 'white' ? 'gładko wyszpachlowana i pomalowana na biało (boki i spód)' : 'beton architektoniczny, surowy, jasnoszary'};`);
  else if (mat === 'wood') lines.push(`- konstrukcja: ${structureSpec(c.structure.type).label.toLowerCase()} z tego samego drewna co stopnice;`);
  else lines.push(`- konstrukcja: ${structureSpec(c.structure.type).label.toLowerCase()}, stal malowana proszkowo: ${steel};`);
  lines.push(`- stopnice: lite drewno, ${wood}, grubość ${cm(c.stairs.treadThickness)} cm, ${c.stairs.nosing > 0.005 ? `z noskiem wysuniętym ${cm(c.stairs.nosing)} cm` : 'bez noska'}, widoczne naturalne usłojenie, matowy lakier lub olej;`);
  if (!spiral) lines.push(`- styl stopni: ${style}${['closedFront', 'boxed', 'solid'].includes(stepStyleOf(c)) ? `, podstopnice: ${RISER_FINISHES.find((x) => x.key === c.structure.riserFinish)!.label.toLowerCase()}` : ''};`);
  if (r.outer === 'none' && r.inner === 'none') lines.push('- bez balustrady;');
  else if (r.type === 'glass') {
    lines.push(`- balustrada: szkło hartowane laminowane VSG, ${GLASS_TINTS.find((g) => g.key === r.glassTint)!.label.toLowerCase()}, wysokość ${cm(r.height)} cm, mocowanie: ${GLASS_MOUNTS.find((g) => g.key === r.glassMount)!.label.toLowerCase()}${r.glassMount === 'channel' ? (r.glassBase === 'white' ? ' w kolorze białym, zlicowana z bokiem schodów' : ` w kolorze stali (${steel})`) : ''}, góra: ${GLASS_TOPS.find((g) => g.key === r.glassTop)!.label.toLowerCase()}${r.glassTop === 'woodCap' ? ` (${wood})` : ''}; realistyczne odbicia i lekko zielonkawa krawędź tafli;`);
  } else lines.push(`- balustrada: ${railingSpec(r.type).label.toLowerCase()}, wysokość ${cm(r.height)} cm, pochwyt ${r.handrailMaterial === 'wood' ? `drewniany (${wood})` : 'stalowy'}, kolor: ${r.separateColor ? r.color : steel};`);
  lines.push('');
  lines.push('ŚWIATŁO I NASTRÓJ:');
  if (c.lighting.led) {
    const mode = LED_MODES.find((m) => m.key === ledModeOf(c, s))?.label.toLowerCase() ?? 'pod noskami';
    lines.push(`- oświetlenie LED schodów: ${mode}, barwa ${c.lighting.ledTemp} K (${c.lighting.ledTemp === 2700 ? 'ciepła' : 'neutralna'}), miękka poświata na podstopnicach i stopniach, bez widocznych punktów diod;`);
  }
  lines.push(c.lighting.night ? '- pora: wieczór, wnętrze przygaszone, dominuje ciepłe światło LED schodów.' : '- pora: dzień, miękkie naturalne światło z okna, delikatne cienie.');
  lines.push('');
  lines.push('WNĘTRZE: nowoczesny dom jednorodzinny, gładkie ściany w ciepłej bieli, drewniana podłoga w odcieniu zbliżonym do stopnic. Dodatki oszczędne i neutralne (np. obraz, wazon z gałązkami) — nie mogą zasłaniać schodów.');
  lines.push('');
  lines.push('KADR: perspektywa z poziomu oczu stojącej osoby, obiektyw ok. 24–28 mm, pionowe linie proste, ostrość na całych schodach, format pionowy 2:3, wysoka rozdzielczość.');
  lines.push('');
  lines.push('NIE DODAWAJ: wymiarów, linii pomocniczych, napisów, logo, ludzi ani zwierząt. Zrzuty to model techniczny — zastąp jego uproszczone tekstury realistycznymi materiałami, ale geometrii nie zmieniaj.');
  return lines.join('\n');
}
