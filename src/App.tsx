import { useCallback, useEffect, useRef, useState } from "react";
import { FormPanel } from "./components/FormPanel";
import { Sheet } from "./components/Sheet";
import {
  DEFAULTS,
  EMPTY_PERSON,
  loadLogo,
  loadStored,
  readLogoFile,
  saveLogo,
  saveStored,
  suggestSession,
  type PageData,
} from "./lib/config";
import { exportPdf, printSheet } from "./lib/pdf";
import lu_logo from "./assets/LU_Logo-JPG_100220.jpg";

const SHEET_W = 793.7; // 210mm @96dpi
const SHEET_H = 1122.5; // 297mm @96dpi

export default function App() {
  const [d, setD] = useState<PageData>(() => loadStored() ?? DEFAULTS);
  const [logo, setLogo] = useState<string | null>(() => loadLogo() ?? lu_logo);
  const [busy, setBusy] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [status, setStatus] = useState("Live preview");

  const hostRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => saveStored(d), [d]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.max(0.24, Math.min(1, (w - 4) / SHEET_W)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const update = useCallback((patch: Partial<PageData>) => setD((p) => ({ ...p, ...patch })), []);

  const handleGenerate = useCallback(() => {
    setPressing(true);
    setStatus("Front page generated");
    window.setTimeout(() => setPressing(false), 420);
  }, []);

  const handlePdf = useCallback(async () => {
    const node = sheetRef.current;
    if (!node || busy) return;
    setBusy(true);
    setStatus("Rendering PDF…");
    const slug = (d.rollNumber || d.studentName || "Front-Page").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
    try {
      await exportPdf(node, `LU-Practical-File-${slug || "Front-Page"}.pdf`);
      setStatus("PDF downloaded");
    } catch (err) {
      console.error(err);
      setStatus("PDF failed — try Print Page");
    } finally {
      setBusy(false);
    }
  }, [busy, d.rollNumber, d.studentName]);

  const handleReset = useCallback(() => {
    setD({ ...EMPTY_PERSON, session: suggestSession() });
    setLogo(null);
    saveLogo(null);
    setStatus("Form cleared");
  }, []);

  const handleEdit = useCallback(() => {
    const input = document.getElementById("studentName");
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => input?.focus(), 260);
  }, []);

  const handleLogo = useCallback(async (file: File | null) => {
    if (!file) {
      setLogo(null);
      saveLogo(null);
      setStatus("Default seal restored");
      return;
    }
    try {
      const data = await readLogoFile(file);
      setLogo(data);
      saveLogo(data);
      setStatus("Logo updated");
    } catch {
      setStatus("Could not read that file");
    }
  }, []);

  return (
    <div className="app-root flex min-h-screen flex-col">
      <header className="no-print relative z-20 bg-[#efece4]">
        <div className="mx-auto w-full max-w-[1680px] px-5 pt-6 pb-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div className="min-w-0">
              <p className="font-cond text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8b1a1a]">
                University of Lucknow · Examination Stationery
              </p>
              <h1 className="mt-1.5 font-cond text-[clamp(30px,6.2vw,62px)] font-bold uppercase leading-[0.94] tracking-[0.03em] text-[#111]">
                LU Practical File Generator
              </h1>
            </div>
            <p className="max-w-[36ch] border-l-2 border-[#8b1a1a] pl-4 font-body text-[13px] italic leading-relaxed text-[#55504a] sm:text-[14.5px]">
              Create Your University of Lucknow Practical File Cover Page in Seconds.
            </p>
          </div>
        </div>
        <div className="h-px bg-[#111]" />
        <div className="mt-[3px] h-px bg-[#111]" />
      </header>

      <main className="app-main grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,404px)_minmax(0,1fr)]">
        <aside className="no-print border-b border-[#ddd8cc] bg-[#f5f3ee] px-5 pt-6 pb-6 sm:px-7 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0 lg:pb-0">
          <FormPanel
            d={d}
            onChange={update}
            logo={logo}
            onLogo={handleLogo}
            onGenerate={handleGenerate}
            onPdf={handlePdf}
            onPrint={printSheet}
            onReset={handleReset}
            onEdit={handleEdit}
            busy={busy}
          />
        </aside>

        <section
          className="desk grain relative overflow-hidden px-4 py-7 sm:px-8 sm:py-10"
          style={{
            backgroundColor: "#efece4",
            backgroundImage: 'url("images/desk.jpg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="no-print relative z-10 mx-auto flex w-full max-w-[794px] flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-3 font-cond text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b655b]">
            <span>A4 · 210 × 297 mm · Portrait</span>
            <span className="text-[#8b1a1a]">{status}</span>
          </div>

          <div ref={hostRef} className="relative z-10 flex w-full justify-center">
            <div
              className={`sheet-frame${pressing ? " sheet-press" : ""}`}
              style={{ position: "relative", width: SHEET_W * scale, height: SHEET_H * scale }}
            >
              <div
                className="sheet-scale"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: SHEET_W,
                  height: SHEET_H,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <div ref={sheetRef}>
                  <Sheet d={d} logo={logo} />
                </div>
              </div>
            </div>
          </div>

          <div className="no-print relative z-10 mx-auto mt-4 max-w-[794px] font-body text-[11.5px] italic leading-relaxed text-[#7d766a]">
            The sheet above is exactly A4. Download keeps the double border, colours and spacing; Print uses your
            browser&rsquo;s A4 paper settings.
          </div>
        </section>
      </main>
    </div>
  );
}
