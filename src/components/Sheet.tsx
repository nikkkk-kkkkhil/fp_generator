import { Crest } from "./Crest";
import { FitText } from "./FitText";
import { courseHeading, type PageData } from "../lib/config";

const INK = "#111111";
const RED = "#8B1A1A";
const BLANK = "#a49d90";

const BODY = '"Libre Baskerville", Georgia, "Times New Roman", serif';
const DISPLAY = '"Playfair Display", Georgia, "Times New Roman", serif';
const COND = '"Barlow Condensed", Arial, sans-serif';

function Blank({ w = "44mm", color = BLANK }: { w?: string; color?: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: w,
        height: "0.9em",
        verticalAlign: "baseline",
        borderBottom: `0.3mm solid ${color}`,
      }}
    />
  );
}

function Lines({
  text,
  w,
  color,
  style,
}: {
  text: string;
  w: string;
  color?: string;
  style?: React.CSSProperties;
}) {
  if (!text.trim()) return <Blank w={w} />;
  return <span style={{ color, ...style }}>{text}</span>;
}

export function Sheet({ d, logo }: { d: PageData; logo: string | null }) {
  const heading = courseHeading(d).trim();
  const isClassic = d.template === "classic";

  return (
    <div
      className="sheet print-root"
      role="group"
      aria-label={`Practical file front page preview for ${d.studentName || "student"}`}
    >
      {/* double rule border */}
      <div
        style={{
          position: "absolute",
          top: "7mm",
          right: "7mm",
          bottom: "7mm",
          left: "7mm",
          border: `0.55mm solid ${INK}`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "11mm",
          right: "11mm",
          bottom: "11mm",
          left: "11mm",
          border: `0.3mm solid ${INK}`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: "11mm",
          right: "11mm",
          bottom: "11mm",
          left: "11mm",
          padding: "9mm 8mm 7mm",
          display: "flex",
          flexDirection: "column",
          color: INK,
        }}
      >
        {/* ── A. emblem + faculty + course ─────────────────────────── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div style={{ width: "100%", marginBottom: "3mm" }}>
            <FitText
              base={27}
              min={18}
              style={{
                fontFamily: COND,
                fontWeight: 700,
                textAlign: "center",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: INK,
              }}
            >
              {d.universityName}
            </FitText>
          </div>

          <Crest size={174} logo={logo} />

          <div style={{ marginTop: "7mm", width: "100%" }}>
            <FitText
              base={15.5}
              min={9}
              style={{
                fontFamily: BODY,
                fontWeight: 700,
                textAlign: "center",
                letterSpacing: "0.17em",
                textTransform: "uppercase",
                color: INK,
              }}
            >
              {d.faculty || "Faculty"}
            </FitText>
          </div>

          {heading && (
            <div style={{ marginTop: "5mm", width: "100%" }}>
              <FitText
                base={isClassic ? 56 : 44}
                min={20}
                style={{
                  fontFamily: isClassic ? DISPLAY : BODY,
                  fontWeight: isClassic ? 900 : 700,
                  textAlign: "center",
                  letterSpacing: isClassic ? "0.01em" : "0.05em",
                  lineHeight: 1.14,
                  color: INK,
                }}
              >
                {heading}
              </FitText>
            </div>
          )}
        </div>

        <div style={{ flex: "0 0 auto", flexGrow: 0.7 }} />

        {/* ── B. practical file details ────────────────────────────── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
          }}
        >
          <FitText
            base={17}
            min={11}
            style={{
              fontFamily: COND,
              fontWeight: 600,
              textAlign: "center",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: INK,
            }}
          >
            {d.fileType}
          </FitText>

          {d.labName.trim() ? (
            <div style={{ marginTop: "4mm", width: "100%" }}>
              <FitText
                base={20}
                min={12}
                style={{
                  fontFamily: BODY,
                  fontWeight: 700,
                  textAlign: "center",
                  color: INK,
                }}
              >
                {d.labName}
              </FitText>
            </div>
          ) : null}

          <div style={{ marginTop: "4mm", width: "100%" }}>
            <FitText
              base={26}
              min={13}
              style={{
                fontFamily: DISPLAY,
                fontWeight: 700,
                textAlign: "center",
                letterSpacing: "0.01em",
                color: INK,
              }}
            >
              {d.subjectName.trim() ? d.subjectName : <Blank w="70mm" />}
            </FitText>
          </div>

          {d.subjectCode.trim() ? (
            <div style={{ marginTop: "4mm", width: "100%" }}>
              <FitText
                base={18}
                min={11}
                style={{
                  fontFamily: BODY,
                  fontWeight: 400,
                  textAlign: "center",
                  letterSpacing: "0.1em",
                  color: INK,
                }}
              >
                {d.subjectCode}
              </FitText>
            </div>
          ) : null}
        </div>

        <div style={{ flex: "1 1 auto" }} />

        {/* ── C. submission + session ──────────────────────────────── */}
        <div style={{ width: "100%" }}>
          <div style={{ display: "flex", gap: "8mm" }}>
            <div style={{ flex: "1 1 0", textAlign: "left" }}>
              <FitText
                base={21}
                min={13}
                style={{
                  fontFamily: DISPLAY,
                  fontWeight: 700,
                  textAlign: "left",
                  color: INK,
                }}
              >
                Submitted to –
              </FitText>
              <div style={{ marginTop: "5mm" }}>
                <FitText
                  base={18}
                  min={11}
                  style={{
                    fontFamily: BODY,
                    fontWeight: 400,
                    textAlign: "left",
                    color: INK,
                  }}
                >
                  <Lines text={d.teacherName} w="52mm" />
                </FitText>
              </div>
            </div>

            <div style={{ flex: "1 1 0", textAlign: "right" }}>
              <FitText
                base={21}
                min={13}
                style={{
                  fontFamily: DISPLAY,
                  fontWeight: 700,
                  textAlign: "right",
                  color: INK,
                }}
              >
                Submitted by –
              </FitText>
              <div style={{ marginTop: "5mm" }}>
                <FitText
                  base={20}
                  min={11}
                  style={{
                    fontFamily: BODY,
                    fontWeight: 700,
                    textAlign: "right",
                    color: RED,
                  }}
                >
                  <Lines text={d.studentName} w="52mm" color={RED} />
                </FitText>
              </div>
              <div style={{ marginTop: "5mm" }}>
                <FitText
                  base={15}
                  min={10}
                  style={{
                    fontFamily: BODY,
                    fontWeight: 400,
                    textAlign: "right",
                    letterSpacing: "0.08em",
                    color: INK,
                  }}
                >
                  Roll No.
                </FitText>
              </div>
              <div style={{ marginTop: "1.5mm" }}>
                <FitText
                  base={18}
                  min={11}
                  style={{
                    fontFamily: BODY,
                    fontWeight: 700,
                    textAlign: "right",
                    letterSpacing: "0.04em",
                    fontVariantNumeric: "tabular-nums lining-nums",
                    color: RED,
                  }}
                >
                  <Lines text={d.rollNumber} w="46mm" color={RED} />
                </FitText>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "9mm" }}>
            <FitText
              base={14}
              min={9}
              style={{
                fontFamily: BODY,
                fontStyle: "italic",
                textAlign: "center",
                letterSpacing: "0.12em",
                color: INK,
              }}
            >
              Academic Session {d.session}
            </FitText>
          </div>
        </div>
      </div>
    </div>
  );
}
