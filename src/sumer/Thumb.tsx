// Ảnh bìa dọc: khối muối khổng lồ rình sau tường thành, lính gác nhìn ra ngoài mà không biết.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Grain, Guard, SaltCube } from "./characters";
import { loadFonts } from "./fonts";
import { range, rnd, rr } from "./motion";
import { Bg, Dust, Glow, Rays } from "./primitives";
import { Carved, CityWall, Cuneiform, Palm, Tablet, Tower, Ziggurat } from "./props";
import { C } from "./theme";

loadFonts();

const WALL = 1010;

/** Bàn tay muối bấu qua mép tường */
const Grip: React.FC<{ x: number; flip?: boolean }> = ({ x, flip }) => (
  <g transform={`translate(${x} ${WALL - 34}) scale(${flip ? -1 : 1} 1)`} strokeLinejoin="round">
    {range(3).map((i) => (
      <g key={i} transform={`translate(${i * 58} ${i === 1 ? -8 : 0})`}>
        <rect x={-25} y={0} width={56} height={112} rx={24} fill={C.saltDeep} />
        <rect x={-29} y={-6} width={52} height={112} rx={24} fill={C.salt} />
      </g>
    ))}
  </g>
);

export type ThumbProps = { top: string; topSize: number; bottom: string; bottomSize: number };

export const Thumb: React.FC<ThumbProps> = ({ top, topSize, bottom, bottomSize }) => (
  <AbsoluteFill>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <Bg
        stops={[
          ["#12083C", 0],
          ["#3A1678", 0.24],
          ["#8C2F9E", 0.44],
          ["#EE5B88", 0.6],
          ["#FF9A6B", 0.76],
        ]}
      />
      <Rays x={540} y={640} n={14} color="#FFD9A0" o={0.13} rot={8} />
      <Dust t={2} n={40} h={1000} seed={3} colors={[C.cream, "#FFB6D0", "#B7A0FF"]} kinds={["dot", "star", "ring"]} o={0.85} />
      <Ziggurat x={130} y={1000} s={0.9} flat="#5E2390" />
      <Ziggurat x={985} y={1000} s={0.74} flat="#5E2390" />
      <Palm x={60} y={1010} s={0.8} t={0} flat="#4C1B80" seed={8} />
      <Glow x={540} y={640} r={760} color="#FFFFFF" o={0.42} />

      <SaltCube x={530} y={650} s={3.75} mood="evil" open={1} look={[0, 0.5]} limbs={false} />

      <Guard x={66} y={930} s={0.6} seed={4} mouth="flat" brow={12} look={[-1, 0]} shadow={false} />
      <Guard x={1014} y={930} s={0.6} seed={7} flip mouth="flat" brow={12} look={[-1, 0]} shadow={false} />
      <CityWall y={WALL} h={1000} />
      <Grip x={262} />
      <Grip x={818} flip />
      <Tower x={8} y={1920} h={1010} w={230} />
      <Tower x={1072} y={1920} h={1010} w={230} />

      <rect x={-20} y={1700} width={1120} height={260} fill="#3B1463" />
      <path d="M-20 1700H1100V1734Q820 1758 540 1736T-20 1734Z" fill="#8E3F85" />
      <Tablet x={540} y={1370} w={900} h={470} r={-1.5}>
        <Cuneiform x={-370} y={-192} w={740} s={1.1} c="#C2713F" seed={2} />
        <Carved x={0} y={-8} size={topSize}>
          {top}
        </Carved>
        <Carved x={0} y={150} size={bottomSize} c="#C21E3A">
          {bottom}
        </Carved>
      </Tablet>
      {range(17).map((i) => (
        <Grain key={i} x={92 + i * 56} y={1716 + rr(i, -6, 34)} s={1.4 + rnd(i) * 0.9} r={rr(i + 9, -20, 20)} />
      ))}
    </svg>
  </AbsoluteFill>
);
