import React from "react";
import { CAPTIONS } from "./beats";
import { clamp, pop } from "./motion";
import { C, FONT } from "./theme";

const Y = 1470;

/** Phụ đề cháy chữ: 2-4 từ, một chỗ cố định, chữ "muối" luôn trắng như muối */
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((k) => t >= k.start - 0.03 && t < k.end - 0.03);
  if (!c) return null;
  const p = pop(t, c.start - 0.06, 0.2, 1.4);
  const size = c.text.length > 19 ? 84 : 92;
  return (
    <g transform={`translate(540 ${Y}) scale(${0.84 + 0.16 * clamp(p, 0, 1.2)})`}>
      <text
        x={0}
        y={0}
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight={800}
        fontSize={size}
        fill={C.cream}
        stroke="#17083A"
        strokeWidth={24}
        strokeLinejoin="round"
        paintOrder="stroke fill"
      >
        {c.text.split(/(muối)/i).map((w, i) => (
          <tspan key={i} fill={w.toLowerCase() === "muối" ? "#FFFFFF" : "#FFE7A8"}>
            {w}
          </tspan>
        ))}
      </text>
    </g>
  );
};
