export function Forest() {
  return (
    <svg
      className="absolute bottom-0 w-full pointer-events-none"
      viewBox="0 0 200 250"
      aria-hidden="true"
    >
      {["#15477e", "#13518e", "#0c4078", "#062951", "#051f41"].map((fill, l) => {
        const y = (i: number) =>
          105 +
          l * 33 +
          23 * Math.sin(i * 0.07 + l * 2) +
          12 * Math.sin(i * 0.14 + l) +
          4 * Math.cos(i * 1.5);
        return (
          <g key={fill} fill={fill}>
            <path
              d={
                "M0 250 " +
                Array.from({ length: 101 }, (_, i) => `L${i * 2} ${y(i)}`).join(" ") +
                " V260Z"
              }
            />
            {Array.from({ length: 100 }, (_, i) => (
              <path
                key={i}
                transform={`translate(${i * 2},${y(i) + 5}) scale(${0.2 + l * l * 0.16 * (1 + Math.cos(i * 15))})`}
                d="M0 -15L-2 -9H-1L-3 -5H-2L-4 0H4L2 -5H3L1 -9H2Z"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
export default function Beacon() {
  return (
    <svg className="beacon" viewBox="0 0 180 150" aria-hidden="true">
      <defs>
        {[
          ["#a0e7ff", "#378bff", "#1142d7"],
          ["#f7ffff", "#9dceff", "#4182f1"],
          ["#439bff", "#1e61fb", "#092cae"],
        ].map(([a, b, c], i) => (
          <linearGradient id={"g" + i} key={a} x2="90%" y2="32%">
            <stop stopColor={a} />
            <stop offset=".53" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="90" cy="122" rx="78" ry="21" fill="#b2dbff" stroke="white" />
      <ellipse cx="90" cy="119" rx="69" ry="19" fill="none" stroke="white" />
      <ellipse cx="90" cy="115" rx="56" ry="18" fill="url(#g2)" />
      <path d="M34 105v9a56 17 0 0 0 112 0v-9" fill="url(#g1)" />
      <ellipse cx="90" cy="105" rx="56" ry="17" fill="#f1fbff" />
      <path
        d="M44 103L52 62C59 24 121 24 128 62L136 103A46 13 0 0 1 44 103"
        fill="url(#g0)"
        stroke="#599dfc"
      />
      <path d="M53 92L60 61Q66 43 90 43Q68 53 66 92Z" fill="white" opacity=".55" />
      <path d="M44 99Q87 115 136 99" stroke="#91dcff" fill="none" strokeWidth="2" />
      <path d="M90 59v19M90 89v1" stroke="white" strokeWidth="8" strokeLinecap="round" />
      <path
        d="M90 8v14M45 20l9 12M16 55l16 5M135 20l-9 12M164 55l-16 5"
        stroke="#388cff"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}
