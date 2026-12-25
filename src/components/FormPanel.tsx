import { useRef } from "react";
import {
  BRANCHES,
  COURSES,
  suggestSession,
  type PageData,
} from "../lib/config";

type Props = {
  d: PageData;
  onChange: (patch: Partial<PageData>) => void;
  logo: string | null;
  onLogo: (file: File | null) => void;
  onGenerate: () => void;
  onPdf: () => void;
  onPrint: () => void;
  onReset: () => void;
  onEdit: () => void;
  busy: boolean;
};

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="lbl mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type="text"
        className="field"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? (
        <span className="mt-1 block font-cond text-[10px] uppercase tracking-[0.14em] text-[#a9a294]">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

function Picker({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="lbl mb-1.5">
        {label}
      </label>
      <select
        id={id}
        className="field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

function SectionTitle({
  children,
  n,
}: {
  children: React.ReactNode;
  n: string;
}) {
  return (
    <div className="mb-3 mt-7 flex items-baseline gap-3">
      <span className="font-cond text-[11px] font-bold tracking-[0.2em] text-[#8b1a1a]">
        {n}
      </span>
      <span className="font-cond text-[12px] font-semibold uppercase tracking-[0.22em] text-[#55504a]">
        {children}
      </span>
      <span className="h-px flex-1 bg-[#ddd8cc]" />
    </div>
  );
}

export function FormPanel(p: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { d, onChange } = p;

  const branchOptions = BRANCHES.includes(d.branch)
    ? BRANCHES
    : [d.branch, ...BRANCHES];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        p.onGenerate();
      }}
    >
      <div>
        <div className="flex items-baseline justify-between gap-3 border-b border-[#ddd8cc] pb-3">
          <h2 className="font-cond text-[13px] font-bold uppercase tracking-[0.26em] text-[#111]">
            Enter your details
          </h2>
          <button
            type="button"
            onClick={p.onEdit}
            className="font-cond text-[11px] uppercase tracking-[0.16em] text-[#8b1a1a] underline underline-offset-4 transition-colors hover:text-[#6e1414]"
          >
            Edit details
          </button>
        </div>

        <SectionTitle n="00">Institution</SectionTitle>

        <Field
          id="universityName"
          label="University / College Name"
          value={d.universityName}
          onChange={(v) => onChange({ universityName: v })}
          placeholder="UNIVERSITY OF LUCKNOW"
        />

        <SectionTitle n="01">Student</SectionTitle>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <div className="col-span-2">
            <Field
              id="studentName"
              label="Student Name"
              value={d.studentName}
              onChange={(v) => onChange({ studentName: v })}
              placeholder="e.g. Aarav Sharma"
            />
          </div>
          <Field
            id="rollNumber"
            label="Roll Number"
            value={d.rollNumber}
            onChange={(v) => onChange({ rollNumber: v })}
            placeholder="23105101001"
          />
          <Field
            id="batch"
            label="Batch"
            value={d.batch}
            onChange={(v) => onChange({ batch: v })}
            placeholder="P2"
          />
          <Field
            id="section"
            label="Section"
            value={d.section}
            onChange={(v) => onChange({ section: v })}
            placeholder="2"
          />
        </div>

        <SectionTitle n="02">Submission</SectionTitle>
        <Field
          id="teacherName"
          label="Teacher / Faculty Name"
          value={d.teacherName}
          onChange={(v) => onChange({ teacherName: v })}
          placeholder="e.g. Prof. R. K. Verma"
        />

        <SectionTitle n="03">Practical file</SectionTitle>
        <div className="mb-4">
          <span className="lbl mb-2">File Type</span>
          <div className="flex border border-[#111]">
            {(["Lab File", "Practical File"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onChange({ fileType: t })}
                className={`flex-1 px-2 py-2 font-cond text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  d.fileType === t
                    ? "bg-[#111] text-white"
                    : "bg-transparent text-[#55504a] hover:bg-[#e6e1d6]"
                }`}
                aria-pressed={d.fileType === t}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <div className="col-span-2">
            <Field
              id="subjectName"
              label="Subject Name"
              value={d.subjectName}
              onChange={(v) => onChange({ subjectName: v })}
              placeholder="Data Structure Lab"
            />
          </div>
          <Field
            id="subjectCode"
            label="Subject Code"
            value={d.subjectCode}
            onChange={(v) => onChange({ subjectCode: v })}
            placeholder="NCS – 351"
          />
          <Field
            id="labName"
            label="Lab Name"
            value={d.labName}
            onChange={(v) => onChange({ labName: v })}
            placeholder="optional"
          />
        </div>

        <SectionTitle n="04">Course</SectionTitle>

        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <div className="min-w-0">
            <Picker
              id="course"
              label="Course"
              value={d.course}
              options={COURSES}
              onChange={(v) =>
                onChange({
                  course: v,
                  courseCustom: v === "Other" ? d.courseCustom : "",
                })
              }
            />

            {d.course === "Other" && (
              <div className="mt-3">
                <Field
                  id="courseCustom"
                  label="Your Course Name (Optional)"
                  value={d.courseCustom}
                  onChange={(v) => onChange({ courseCustom: v })}
                  placeholder="Enter your course name"
                />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <Picker
              id="branch"
              label="Branch"
              value={d.branch}
              options={BRANCHES}
              onChange={(v) =>
                onChange({
                  branch: v,
                  branchCustom: v === "Other" ? d.branchCustom : "",
                })
              }
            />

            {d.branch === "Other" && (
              <div className="mt-3">
                <Field
                  id="branchCustom"
                  label="Your Branch Name (Optional)"
                  value={d.branchCustom}
                  onChange={(v) => onChange({ branchCustom: v })}
                  placeholder="Enter your branch name"
                />
              </div>
            )}
          </div>

          <div className="col-span-2">
            <Field
              id="faculty"
              label="Faculty / Department"
              value={d.faculty}
              onChange={(v) => onChange({ faculty: v })}
              placeholder="Faculty of Engineering and Technology"
            />
          </div>
        </div>

        <SectionTitle n="05">Session &amp; template</SectionTitle>
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <Field
            id="session"
            label="Academic Session"
            value={d.session}
            onChange={(v) => onChange({ session: v })}
            hint={`now ${suggestSession()}`}
          />
          <div className="min-w-0">
            <span className="lbl mb-1.5">Template</span>
            <div className="flex border border-[#111]">
              {(["classic", "formal"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChange({ template: t })}
                  className={`flex-1 px-1 py-[7px] font-cond text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    d.template === t
                      ? "bg-[#111] text-white"
                      : "bg-transparent text-[#55504a] hover:bg-[#e6e1d6]"
                  }`}
                  aria-pressed={d.template === t}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <span className="lbl mb-1.5">University Logo</span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn btn-ghost px-3! py-2! text-[12px]!"
            >
              Upload logo
            </button>
            {p.logo ? (
              <button
                type="button"
                onClick={() => p.onLogo(null)}
                className="font-cond text-[11px] uppercase tracking-[0.16em] text-[#8b1a1a] underline underline-offset-4"
              >
                Use drawn crest
              </button>
            ) : (
              <span className="font-body text-[12px] italic text-[#8c8578]">
                default seal in use
              </span>
            )}
            {p.logo ? (
              <img
                src={p.logo}
                alt=""
                className="h-9 w-9 border border-[#ddd8cc] object-contain"
              />
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            className="hidden"
            onChange={(e) => {
              p.onLogo(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
        </div>

        <p className="mt-5 border-t border-dashed border-[#ddd8cc] pt-3 font-body text-[12px] leading-relaxed italic text-[#8c8578]">
          Sample details are loaded so the preview looks right — replace them
          with your own. Everything you type stays in this browser only.
        </p>
      </div>

      <div className="sticky bottom-0 mt-6 border-t border-[#111] bg-[#f5f3ee] pt-4 pb-1">
        <button type="submit" className="btn w-full" disabled={p.busy}>
          {p.busy ? "Generating…" : "Generate Front Page"}
        </button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={p.onPdf}
            disabled={p.busy}
          >
            Download PDF
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.onPrint}>
            Print Page
          </button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-ghost" onClick={p.onEdit}>
            Edit Details
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.onReset}>
            Reset Form
          </button>
        </div>
      </div>
    </form>
  );
}
