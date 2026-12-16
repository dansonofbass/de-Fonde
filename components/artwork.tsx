/** Decorative illustration without market data or performance claims. */
export function Artwork() {
  return (
    <div className="artwork" aria-hidden="true">
      <svg viewBox="0 0 520 340" fill="none">
        <rect
          x="1"
          y="1"
          width="518"
          height="338"
          rx="10"
          stroke="#C0C7D1"
          strokeOpacity=".35"
        />
        <g stroke="#C0C7D1" strokeOpacity=".13">
          {[46, 100, 154, 208, 262, 316].map((y) => (
            <path key={y} d={"M2 " + y + "H518"} />
          ))}
          {[46, 118, 190, 262, 334, 406, 478].map((x) => (
            <path key={x} d={"M" + x + " 2V338"} />
          ))}
        </g>
        <g fill="#C0C7D1" fillOpacity=".28">
          {[248, 224, 236, 198, 210, 178, 190, 144, 166, 126, 140, 100, 82].map(
            (y, i) => (
              <rect
                key={i}
                x={42 + i * 35}
                y={y}
                width="14"
                height={40 + (i % 3) * 12}
                rx="2"
              />
            ),
          )}
        </g>
        <path
          d="M25 275L76 253L127 266L180 208L228 229L280 173L324 196L378 137L420 155L489 84"
          stroke="#C0C7D1"
          strokeWidth="3"
        />
        <text x="28" y="320" fill="#C0C7D1" fontSize="11" letterSpacing="2">
          PERSPECTIVE · CONNECTION · TOOLS
        </text>
      </svg>
    </div>
  );
}
