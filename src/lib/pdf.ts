
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const SHEET_W = 793.7;
const SHEET_H = 1122.5;

/**
 * Export the A4 sheet as a single-page PDF.
 * Waits for fonts and images before capturing the page.
 */
export async function exportPdf(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const scaled = Array.from(
    document.querySelectorAll<HTMLElement>(".sheet-scale")
  );

  const backup = scaled.map((el) => el.getAttribute("style"));

  try {
    // Remove preview scaling before capturing.
    scaled.forEach((el) => {
      el.style.transform = "none";
      el.style.transformOrigin = "top left";
      el.style.width = `${SHEET_W}px`;
      el.style.height = `${SHEET_H}px`;
    });

    // Wait for custom fonts.
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    // Wait for images to load.
    const images = Array.from(element.querySelectorAll("img"));

    await Promise.all(
      images.map(async (img) => {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          });
        }

        if (img.decode) {
          await img.decode().catch(() => undefined);
        }
      })
    );

    // Allow the browser to finish layout and painting.
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });

    // Capture the complete A4 page.
    const canvas = await html2canvas(element, {
      scale: 2,
      width: SHEET_W,
      height: SHEET_H,
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#ffffff",
      logging: false,
      scrollX: 0,
      scrollY: 0,
    });

    // Create a single-page A4 PDF.
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const imageData = canvas.toDataURL("image/jpeg", 0.98);

    pdf.addImage(
      imageData,
      "JPEG",
      0,
      0,
      210,
      297,
      undefined,
      "FAST"
    );

    pdf.save(filename);

  } finally {
    // Restore the original preview styles.
    scaled.forEach((el, i) => {
      if (backup[i] === null) {
        el.removeAttribute("style");
      } else {
        el.setAttribute("style", backup[i]!);
      }
    });
  }
}

export function printSheet() {
  window.print();
}
