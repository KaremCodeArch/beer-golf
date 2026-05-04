interface Props {
  current: number;
  total: number;
  holeName: string;
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

export default function HoleProgress({ current, total, holeName }: Props) {
  return (
    <div className="text-center">
      <p
        className="font-display font-bold text-2xl leading-none"
        style={{ color: "var(--gold-bright, #E0A83A)", letterSpacing: "0.04em" }}
      >
        {ROMAN[current] ?? current + 1}
      </p>
      <p
        className="font-body text-[9px] tracking-[0.35em] uppercase mt-1"
        style={{ color: "var(--foam, #F0E0C4)", opacity: 0.4 }}
      >
        of {total} holes
      </p>
      <div className="flex justify-center gap-2 mt-3">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className="transition-all duration-400"
            style={{
              width: i === current ? "20px" : "6px",
              height: "3px",
              borderRadius: "2px",
              background:
                i < current
                  ? "var(--gold, #C4882A)"
                  : i === current
                  ? "var(--gold-bright, #E0A83A)"
                  : "rgba(240,224,196,0.2)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
