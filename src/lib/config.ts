export interface PageData {
  universityName: string;
  studentName: string;
  rollNumber: string;
  teacherName: string;
  subjectName: string;
  labName: string;
  subjectCode: string;
  course: string;
  branch: string;
  courseCustom: string;
  branchCustom: string;
  section: string;
  batch: string;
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
  "Other",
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
  "Other",
];

export function suggestSession(d = new Date()): string {
  const y = d.getFullYear();
  const m = d.getMonth();
  const start = m >= 6 ? y : y - 1;
  const end = (start + 1) % 100;
  return `${start}-${String(end).padStart(2, "0")}`;
}

export const DEFAULTS: PageData = {
  universityName: "UNIVERSITY OF LUCKNOW",
  studentName: "Your name",
  rollNumber: "23105101000",
  teacherName: "Prof. R. K. Verma",
  subjectName: "Data Structure Lab",
  labName: "",
  subjectCode: "",
  course: "B.Tech",
  branch: "CSE",
  courseCustom: "",
  branchCustom: "",
  batch: "P2",
  section: "2",
  faculty: "Faculty of Engineering and Technology",
  fileType: "Lab File",
  session: suggestSession(),
  template: "classic",
};

export const EMPTY_PERSON: PageData = {
  ...DEFAULTS,
  studentName: "",
  rollNumber: "",
  teacherName: "",
};

export function courseHeading(d: PageData): string {
  const course = d.course === "Other" ? d.courseCustom : d.course;

  const branch = d.branch === "Other" ? d.branchCustom : d.branch;

  return [course, branch, d.section, d.batch]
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

    const parsed = JSON.parse(raw) as Partial<PageData> & {
      section?: string;
      logo?: string | null;
    };

    const { logo, section, ...rest } = parsed;
    void logo;

    return {
      ...DEFAULTS,
      ...rest,
      batch: parsed.batch ?? section ?? DEFAULTS.batch,
      universityName: parsed.universityName ?? DEFAULTS.universityName,
    };
  } catch {
    return null;
  }
}

export function saveStored(d: PageData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
  } catch {
    // Ignore storage quota errors.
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
    // Ignore storage errors.
  }
}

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

          if (scale === 1 && src.length < 400_000) {
            return resolve(src);
          }

          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));

          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(src);

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const hasAlpha =
            file.type === "image/png" || file.type === "image/webp";

          resolve(canvas.toDataURL(hasAlpha ? "image/png" : "image/jpeg", 0.9));
        } catch {
          resolve(src);
        }
      };

      img.src = src;
    };

    reader.readAsDataURL(file);
  });
}
