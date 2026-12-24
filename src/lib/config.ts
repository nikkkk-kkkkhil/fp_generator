export interface PageData {
  studentName: string;
  rollNumber: string;
  teacherName: string;
  subjectName: string;
  labName: string;
  subjectCode: string;
  course: string;
  branch: string;
  year: string;
  semester: string;
  section: string;
  faculty: string;
  fileType: "Lab File" | "Practical File";
  session: string;
  template: "classic" | "formal";
}

export const COURSES = [
  "B.Tech",
  "BCA",
  "BBA",
  "B.Sc",
  "B.A",
  "B.Com",
  "LL.B",
  "B.Pharm",
  "B.Ed",
  "MCA",
  "M.Tech",
  "M.Sc",
  "M.B.A",
];

export const BRANCHES = [
  "CSE",
  "IT",
  "ECE",
  "EE",
  "ME",
  "CE",
  "CS",
  "AI & DS",
  "BCA",
  "Commerce",
  "Arts",
  "N/A",
];

export const YEARS = ["1st", "2nd", "3rd", "4th"];
export const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

/** Current academic session, computed from the system date — never hard-coded. */
export function suggestSession(d = new Date()): string {
  const y = d.getFullYear();
  const m = d.getMonth(); // 0 = January
  const start = m >= 6 ? y : y - 1; // session turns over in July
  const end = (start + 1) % 100;
  return `${start}-${String(end).padStart(2, "0")}`;
}

export const DEFAULTS: PageData = {
  studentName: "Aarav Sharma",
  rollNumber: "23105101001",
  teacherName: "Prof. R. K. Verma",
  subjectName: "Data Structure Lab",
  labName: "",
  subjectCode: "NCS – 351",
  course: "B.Tech",
  branch: "CSE",
  year: "2nd",
  semester: "2",
  section: "P",
  faculty: "Faculty of Engineering and Technology",
  fileType: "Lab File",
  session: suggestSession(),
  template: "classic",
};

export const EMPTY_PERSON: PageData = { ...DEFAULTS, studentName: "", rollNumber: "", teacherName: "" };

/** B.TECH CSE 2 P 2 — course, branch, year digit, section, semester. */
export function courseHeading(d: PageData): string {
  const yearDigit = (d.year.match(/\d+/) ?? [""])[0];
  return [d.course, d.branch, yearDigit, d.section, d.semester]
    .map((s) => (s || "").trim())
    .filter(Boolean)
    .join(" ")
    .toUpperCase();
}

const STORAGE_KEY = "lu-practical-file:v1";

export function loadStored(): PageData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PageData> & { logo?: string | null };
    const { logo, ...rest } = parsed;
    void logo;
    return { ...DEFAULTS, ...rest };
  } catch {
    return null;
  }
}

export function saveStored(d: PageData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
  } catch {
    /* quota — ignore */
  }
}

const LOGO_KEY = "lu-practical-file:logo";

export function loadLogo(): string | null {
  try {
    return localStorage.getItem(LOGO_KEY);
  } catch {
    return null;
  }
}

export function saveLogo(v: string | null) {
  try {
    if (v) localStorage.setItem(LOGO_KEY, v);
    else localStorage.removeItem(LOGO_KEY);
  } catch {
    /* ignore */
  }
}

/** Down-scale an uploaded logo so localStorage stays within quota. */
export function readLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        try {
          const max = 640;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          if (scale === 1 && src.length < 400_000) return resolve(src);
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          const ctx = c.getContext("2d");
          if (!ctx) return resolve(src);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          const hasAlpha = file.type === "image/png" || file.type === "image/webp";
          resolve(c.toDataURL(hasAlpha ? "image/png" : "image/jpeg", 0.9));
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
