
type Props = {
  size: number;
  logo?: string | null;
};

const DEFAULT_LOGO = "images/lucknow-university-logo.jpg";

export function Crest({ size, logo }: Props) {
  const logoSrc = logo || DEFAULT_LOGO;

  return (
    <div
      role="img"
      aria-label="University of Lucknow emblem"
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <img
        src={logoSrc}
        alt="University of Lucknow logo"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
}
