import React from "react";
import { at, CUT } from "./beats";
import { Fore, K } from "./kit";
import { Brew } from "./scenes/A";
import { Boulder } from "./scenes/B";
import { King } from "./scenes/C";
import { Txt } from "../sumer/primitives";

// mỗi bìa dùng lại một cảnh trong video, thêm một dòng chữ lớn ở trên hoặc dưới
const COVERS = {
  bia: { Scene: Brew, t: 0.7, fore: ["#8E3A24", "jar"], dy: 60, lines: [["SẾP DUYỆT!", 260, 176, K.ink]] },
  vua: { Scene: King, t: CUT.king + 1.0, fore: ["#B8683A", "reed"], dy: 0, lines: [["THỢ NGHỈ", 1430, 160, K.ink], ["Ủ BIA", 1700, 236, K.red]] },
  da: { Scene: Boulder, t: at("s13", "bận") + 0.35, fore: ["#B8683A", "rock"], dy: 0, lines: [["NGHỈ LÀM VÌ", 1530, 140, K.ink], ["BẬN VIỆC SẾP", 1730, 140, K.red]] },
} as const;

export const UbiaThumb: React.FC<{ cover: keyof typeof COVERS }> = ({ cover }) => {
  const c = COVERS[cover];
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <g transform={`translate(0 ${c.dy}) translate(540 960) scale(${1 + (2 * c.dy) / 1920}) translate(-540 -960)`}>
        <c.Scene t={c.t} />
        <Fore t={0.6} c={c.fore[0]} kind={c.fore[1]} />
      </g>
      {c.lines.map(([s, y, size, fill]) => (
        <Txt key={s} x={540} y={y} size={size} fill={K.cream} stroke={fill} sw={size * 0.26}>{s}</Txt>
      ))}
    </svg>
  );
};
