// „Wizualizacja AI”: zrzuty PNG z kilku ujęć + gotowy prompt do ChatGPT, żeby wygenerował zdjęciową wizualizację schodów.
import { useMemo, useState } from 'react';
import { Check, Copy, Download, ImageDown, Share2 } from 'lucide-react';
import { aiPrompt } from '../engine/aiPrompt';
import { useConfig, useSolved, useStore, useView, type CameraMode } from '../store/store';
import { capture } from '../three/capture';

interface Shot { name: string; label: string; url: string }
const VIEWS: Array<{ camera: CameraMode; file: string; label: string }> = [
  { camera: 'persp', file: 'schody-1-perspektywa.png', label: 'Perspektywa' },
  { camera: 'eye', file: 'schody-2-poziom-oczu.png', label: 'Poziom oczu' },
  { camera: 'side', file: 'schody-3-z-boku.png', label: 'Z boku' },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function toFiles(shots: Shot[]): Promise<File[]> {
  return Promise.all(shots.map(async (s) => new File([await (await fetch(s.url)).blob()], s.name, { type: 'image/png' })));
}

export function AiSection() {
  const c = useConfig();
  const s = useSolved();
  const view = useView();
  const setView = useStore((st) => st.setView);
  const prompt = useMemo(() => aiPrompt(c, s), [c, s]);
  const [shots, setShots] = useState<Shot[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const makeShots = async () => {
    if (!capture.fn) { setMsg('Podgląd 3D jeszcze się wczytuje — spróbuj za chwilę.'); return; }
    setBusy(true); setMsg(null);
    const prev = { camera: view.camera, showDims: view.showDims, showFootprint: view.showFootprint };
    const out: Shot[] = [];
    try {
      // bez wymiarów i obrysów — model ma być czysty; każde ujęcie po dojechaniu kamery
      for (const v of VIEWS) {
        setView({ camera: v.camera, showDims: false, showFootprint: false });
        await wait(1500);
        const url = capture.fn?.();
        if (url) out.push({ name: v.file, label: v.label, url });
      }
    } finally {
      setView(prev);
      setBusy(false);
    }
    setShots(out);
    if (!out.length) setMsg('Nie udało się zapisać obrazów.');
  };
  const share = async () => {
    try {
      const files = await toFiles(shots);
      if (navigator.canShare?.({ files })) { await navigator.share({ files, title: 'Schody — zrzuty z konfiguratora' }); return; }
    } catch { /* anulowano albo brak wsparcia — pobieramy pliki */ }
    for (const sh of shots) { const a = document.createElement('a'); a.href = sh.url; a.download = sh.name; document.body.appendChild(a); a.click(); a.remove(); await wait(250); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setMsg('Nie udało się skopiować — zaznacz tekst i skopiuj ręcznie.'); }
  };

  return (
    <div data-testid="ai-section">
      <p className="text-[12px] leading-snug text-muted">Zapisz obrazy projektu, wklej je do ChatGPT razem z promptem — dostaniesz wizualizację wyglądającą jak zdjęcie prawdziwych schodów.</p>
      <ol className="mt-3 space-y-3">
        <li>
          <div className="text-[12.5px] font-semibold">1. Obrazy PNG (3 ujęcia, bez wymiarów)</div>
          <button type="button" data-testid="ai-shots" onClick={makeShots} disabled={busy} className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium hover:border-ink/30 disabled:opacity-60">
            <ImageDown size={15} />{busy ? 'Przygotowuję ujęcia…' : shots.length ? 'Przygotuj ponownie' : 'Przygotuj obrazy'}
          </button>
          {shots.length > 0 && (
            <>
              <div className="mt-2 grid grid-cols-3 gap-1.5" data-testid="ai-shot-list">
                {shots.map((sh) => (
                  <a key={sh.name} href={sh.url} download={sh.name} title={`Pobierz: ${sh.label}`} className="group relative block overflow-hidden rounded-lg border border-line bg-paper">
                    <img src={sh.url} alt={sh.label} className="aspect-[4/3] w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-white/85 py-0.5 text-[10.5px]"><Download size={11} />{sh.label}</span>
                  </a>
                ))}
              </div>
              <button type="button" data-testid="ai-save" onClick={share} className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-[12.5px] font-medium text-white hover:bg-ink/85">
                <Share2 size={14} />Zapisz / udostępnij wszystkie
              </button>
            </>
          )}
        </li>
        <li>
          <div className="flex items-center gap-2">
            <div className="flex-1 text-[12.5px] font-semibold">2. Prompt do ChatGPT</div>
            <button type="button" data-testid="ai-copy" onClick={copy} className="flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[11.5px] font-medium hover:border-ink/30">
              {copied ? <><Check size={13} className="text-ok" />Skopiowano</> : <><Copy size={13} />Kopiuj prompt</>}
            </button>
          </div>
          <textarea readOnly data-testid="ai-prompt" value={prompt} rows={9} onFocus={(e) => e.currentTarget.select()} className="mt-1.5 w-full resize-y rounded-lg border border-line bg-paper/60 p-2.5 text-[11.5px] leading-snug text-ink/85 outline-none" />
          <p className="mt-1 text-[11px] leading-snug text-muted">Prompt powstaje z bieżącej konfiguracji (układ, liczba stopni, materiały, balustrada, LED) i zmienia się razem z projektem.</p>
        </li>
      </ol>
      {msg && <p className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-[12px] text-warn">{msg}</p>}
    </div>
  );
}
