// Bảng mẫu nhân vật & đạo cụ — mở composition "SumerSheet" để xem nhanh bộ hình.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Barley, Carved, Coconut, Cuneiform, DAY, House, JarGlass, NIGHT, Palm, SaltBag, Tablet, Tower, Wheat, Ziggurat } from "./props";
import { Grain, Guard, Modern, SaltCube, Sumerian, WaterDrop } from "./characters";
import { Bg, Cloud, Dust, Glow, Pill } from "./primitives";
import { C } from "./theme";
import { loadFonts } from "./fonts";

loadFonts();

export const Sheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <Bg stops={[["#2A1064", 0], ["#7A2F97", 0.55], ["#E8697F", 1]]} />
        <Dust t={t} colors={[C.cream, "#FF9FB4"]} />
        <Glow x={250} y={210} r={300} color="#FFE3A0" />
        <SaltCube x={160} y={190} s={0.95} t={t} mood="evil" shadow />
        <SaltCube x={420} y={190} s={0.7} t={t} mood="sly" look={[1, 0]} />
        <SaltCube x={620} y={190} s={0.6} t={t} mood="sleep" />
        <SaltCube x={800} y={190} s={0.6} t={t} mood="wow" />
        <SaltCube x={970} y={190} s={0.6} t={t} mood="happy" />
        <WaterDrop x={130} y={480} s={0.8} t={t} mouth="grin" />
        <WaterDrop x={350} y={480} s={0.7} t={t} load={3} mouth="smile" />
        <WaterDrop x={560} y={480} s={0.6} t={t} wings={1} mouth="o" />
        <Cloud x={760} y={450} s={0.8} color="#D8C6FF" shade="#A88CE8" />
        {[0, 1, 2, 3].map((i) => (
          <Grain key={i} x={900 + i * 40} y={450} s={1 + i * 0.3} />
        ))}
        <Sumerian x={120} y={980} s={0.68} t={t} seed={1} kind="hair" mouth="grin" />
        <Sumerian x={300} y={980} s={0.68} t={t} seed={2} kind="beard" sash="#2BA8B8" mouth="o" brow={-14} />
        <Sumerian x={480} y={980} s={0.68} t={t} seed={3} kind="bald" sash="#8C5BFF" skin={C.skinC} skinD={C.skinA} mouth="smile" look={[1, 0]} />
        <Guard x={680} y={980} s={0.68} t={t} seed={4} mouth="flat" brow={12} look={[-1, 0]} />
        <Modern x={860} y={980} s={0.62} t={t} seed={5} kind="nonla" scarf mouth="smile" />
        <Modern x={1000} y={980} s={0.55} t={t} seed={6} kind="long" glasses shirt="#2BA8B8" shirtD="#1C7F9C" mouth="flat" brow={14} />
        <Ziggurat x={260} y={1300} s={0.68} p={DAY} />
        <Ziggurat x={700} y={1300} s={0.5} p={NIGHT} />
        <House x={960} y={1300} p={DAY} />
        <Tower x={930} y={1190} h={150} w={120} p={NIGHT} />
        <Wheat x={80} y={1600} h={200} />
        <Wheat x={180} y={1600} h={200} wilt={0.8} />
        <Barley x={280} y={1600} h={200} />
        <Barley x={380} y={1600} h={200} wilt={0.8} />
        <Palm x={520} y={1610} s={0.6} t={t} />
        <Coconut x={660} y={1610} s={0.55} t={t} />
        <SaltBag x={900} y={1480} s={0.7} />
        <Tablet x={300} y={1770} w={520} h={240}>
          <Cuneiform x={-230} y={-92} w={460} c="#B4623F" />
          <Carved x={0} y={30} size={74}>KẺ THÙ NÀY</Carved>
        </Tablet>
        <JarGlass x={760} y={1880} s={0.6} label="MUỐI" />
        <Pill x={930} y={1700} text="3000 TCN" />
        <Modern x={960} y={1900} s={0.4} t={t} seed={7} kind="grey" hair="#C9B8E8" glasses shirt="#F2A03D" shirtD="#C9773F" />
      </svg>
    </AbsoluteFill>
  );
};
