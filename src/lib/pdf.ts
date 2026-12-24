import html2pdf from "html2pdf.js";

/**
 * Export the A4 sheet exactly as shown: portrait A4, margin 0, no blank
 * trailing page, no cropping.
 */
export async function exportPdf(element: HTMLElement, filename: string): Promise<void> {
  const scaled = Array.from(document.querySelectorAll<HTMLElement>(".sheet-scale"));
  const backup = scaled.map((el) => el.getAttribute("style") ?? "");
  scaled.forEach((el) => {
    el.style.transform = "none";
    el.style.width = "210mm";
    el.style.height = "297mm";
  });

  try {
    const worker = html2pdf()
      .set({
        margin: 0,
        filename,
        image: { type: "jpeg", quality: 0.985 },
        enableLinks: false,
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: "#ffffff",
          logging: false,
          scrollX: 0,
          scrollY: 0,
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: [] },
      } as never)
      .from(element)
      .toPdf();

    const pdf = (await worker.get("pdf")) as {
      internal: { getNumberOfPages?: () => number };
      getNumberOfPages?: () => number;
      deletePage: (n: number) => void;
      save: (name?: string) => void;
    };

    const pages = pdf.internal?.getNumberOfPages?.() ?? pdf.getNumberOfPages?.() ?? 1;
    for (let p = pages; p > 1; p--) pdf.deletePage(p);

    pdf.save(filename);
  } finally {
    scaled.forEach((el, i) => el.setAttribute("style", backup[i]));
  }
}

export function printSheet() {
  window.print();
}
