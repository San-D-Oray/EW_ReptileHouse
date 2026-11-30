interface EwLogoProps {
  subtitle?: string;
  lightText?: boolean;
}

export default function EwLogo({
  subtitle = "CAPTIVE-BRED & CERTIFIED REPTILE STORE",
  lightText = false
}: EwLogoProps) {
  return (
    <>
      <span className="brand-mark" aria-hidden="true">EW</span>
      <span className={`brand-copy${lightText ? " brand-copy-light" : ""}`}>
        <strong>EW REPTILE HOUSE</strong>
        <small>{subtitle}</small>
      </span>
    </>
  );
}
