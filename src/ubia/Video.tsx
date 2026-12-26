import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTIONS, CUT, SHOTS } from "./beats";
import { E, go, kf, whip } from "./anim";
import { K, Scorpion } from "./kit";
import { Bloom, Burst, Cam, Clip, Drop, P, SoftWipe } from "./stage";
import { loadFonts } from "../sumer/fonts";
import { clamp, mix, pop } from "../sumer/motion";
import { FONT } from "../sumer/theme";
import { Boss, Brew, Cliff, Gap, lift, Moon, Party, Rush, S, Sting, truck, Wave, You } from "./scenes/A";
import { ARC, Ink, Lazy, nib, Site, SWEEP, TheSlab } from "./scenes/B1";
import { Chief, disc, Drapes, lens, LensGlass, LensRim, Second, Sick, Wait } from "./scenes/B2";
import { Boulder, Clerk, LAUNCH, LEAVE, Ledger, Pillar, Scribe, Shout, Stack, Table } from "./scenes/B3";
import { Days, Feast, King, sun } from "./scenes/C1";

loadFonts();

const SCENES: Record<string, React.FC<S>> = { brew: Brew, boss: Boss, cliff: Cliff, moon: Moon, gap: Gap, party: Party, scorpion: Sting, wave: Wave, slab: TheSlab, crew: Site, tomb: Site, ink: Ink, lazy: Lazy, wait: Wait, sick: Sick, second: Second, chief: Chief, shout: Shout, stone: Boulder, scribe: Scribe, stack: Stack, days: Days, king: King, feast: Feast, you: You };

/** Chỗ nối vào một cảnh: chồng hình từ (điểm cắt − pre) tới (điểm cắt + post). Không nối = cắt lúc hai khung trùng nhau */
type Join = { pre: number; post: number; draw: (t: number, c: number) => React.ReactNode };
const JOIN: Record<string, Join> = {
  // mặt trời loé lên, cùng dãy vách đá đổi từ bóng xanh sang nắng; quản đốc vọt qua ống kính
  cliff: { pre: 0.24, post: 0.36, draw: (t, c) => (
    <>
      <Boss t={t} part="back" />
      <Bloom x={820} y={330} r={2700 * go(t, c - 0.24, 0.6, E.i) + 420 * go(t, c - 0.24, 0.3, E.o)} soft={0.5}><Cliff t={t} /></Bloom>
      <Boss t={t} part="hero" />
    </>
  ) },
  // đi một bước từ ngày sang đêm: mép tối lướt qua theo máy lia
  moon: { pre: 0.44, post: 0.5, draw: (t) => <><Cliff t={t} /><SoftWipe x={mix(1560, -480, truck(t))} w={760}><Moon t={t} /></SoftWipe></> },
  // Khonsu nhảy vào đúng dáng nét đứt, màu tiệc nổ ra từ sau lưng
  party: { pre: 0.1, post: 0.42, draw: (t, c) => (
    <>
      <Gap t={t} />
      <Burst x={540} y={1000} t={t} a={c - 0.05} d={0.36} bands={["#FFF3D8", K.gold, "#FF8A3C", "#B04BD8"]} gap={0.035} e={E.i}><Party t={t} part="back" /></Burst>
      <Party t={t} part="hero" />
    </>
  ) },
  // con bọ cạp khổng lồ chạy ngang ống kính, đuôi nó kéo theo cảnh mới
  scorpion: { pre: 0.3, post: 0.32, draw: (t, c) => {
    const x = kf(t, [c - 0.3, -1500], [c + 0.32, 3300, E.l]);
    const edge = x - 800;
    return (
      <>
        <Party t={t} />
        {edge > 0 ? <Clip d={`M-20 -20H${edge}V1940H-20Z`}><Sting t={t} /></Clip> : null}
        <g transform={`translate(0 ${Math.abs(Math.sin((t - c) * 24)) * -40})`}><Scorpion x={x} y={1840} s={8.6} t={t} run={x / 520} strike={-0.4} /></g>
      </>
    );
  } },
  // máy hất ngược lên trời: hai cảnh xếp chồng thành một trục dọc
  wave: { pre: 0.3, post: 0.42, draw: (t, c) => <><Sting t={t} /><Wave t={t} /><Rush t={t} at={c} c="#FFF3D8" vertical /></> },
  // cuốn sổ rời tay quản đốc, lật sang mặt chữ khắc; ánh tím loang ra từ sau lưng nó
  slab: { pre: 0.24, post: 0.5, draw: (t, c) => (
    <>
      <Wave t={t} part="back" />
      <Burst x={540} y={780} t={t} a={c - 0.1} d={0.44} bands={["#FFE3A0", "#A38BFF", "#5A3BD8"]} gap={0.045}><TheSlab t={t} part="back" /></Burst>
      {lift(t).p < 0.5 ? <Wave t={t} part="hero" /> : <TheSlab t={t} part="hero" />}
    </>
  ) },
  // vẫn phiến đá đó: nắng loang ra sau lưng, đám thợ mọc lên đỡ lấy
  crew: { pre: 0.14, post: 0.42, draw: (t, c) => (
    <>
      <TheSlab t={t} part="back" />
      <Burst x={540} y={780} t={t} a={c - 0.14} d={0.4} bands={["#FFF3D8", "#FFC23C", "#FF9A45"]} gap={0.04}><Site t={t} part="back" /></Burst>
      <Site t={t} part="hero" />
    </>
  ) },
  // cả đường hầm co lại thành một giọt mực đỏ trên đầu cọ
  ink: { pre: 0.3, post: 0.22, draw: (t, c) => {
    const p = go(t, c - 0.3, 0.5, E.i), [nx, ny] = nib(t), q = go(t, c - 0.3, 0.5, E.sine), red = go(t, c - 0.14, 0.24);
    return (
      <>
        <Ink t={t} part="back" />
        <Drop x={mix(560, nx, q)} y={mix(1100, ny, q)} r={mix(1500, 20, p)} ring={K.red}><Site t={t} /><rect width={1080} height={1920} fill={K.red} opacity={red} /></Drop>
        <Ink t={t} part="hero" />
      </>
    );
  } },
  // nét cọ cuối rạch đôi trang giấy; vệt mực căng thành dây võng
  lazy: { pre: 0.28, post: 0.46, draw: (t, c) => {
    const s = go(t, SWEEP, c - SWEEP), p = go(t, c + 0.01, 0.44), half = (up: boolean) => (
      <g transform={`translate(0 ${(up ? -1 : 1) * 1500 * p}) rotate(${(up ? -7 : 6) * p} ${up ? 0 : 1080} 960)`}>
        <Clip d={`${ARC}V${up ? -900 : 2900}H-60Z`}><Ink t={t} part="back" /></Clip>
        <path d={ARC} fill="none" stroke="#FFFFFF" strokeWidth={16} transform={`translate(0 ${up ? -14 : 14})`} />
      </g>
    );
    return (
      <>
        {t < c ? <Ink t={t} part="back" /> : <Lazy t={t} />}
        {t >= c && p < 1 ? <>{half(true)}{half(false)}</> : null}
        {t < c ? <path d={ARC} fill="none" stroke={K.red} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={`${s} 2`} /> : null}
        <Ink t={t} part="hero" />
      </>
    );
  } },
  // bàn tay đập vào ống kính, cả buổi trưa lười biếng rung lên rồi bị vòng xanh nuốt mất
  wait: { pre: 0.1, post: 0.44, draw: (t, c) => (
    <>
      <Lazy t={t} />
      <Burst x={540} y={920} t={t} a={c - 0.03} d={0.32} bands={["#FFF3D8", "#7CF0E0", "#19B3A6"]} gap={0.035} e={E.sine}><Wait t={t} part="back" /></Burst>
      <Wait t={t} part="hero" />
    </>
  ) },
  // chui qua mặt kính lúp vào bức tường toàn chữ ỐM
  sick: { pre: 0.28, post: 0.22, draw: (t, c) => {
    const L = lens(t), q = go(t, c - 0.2, 0.24, E.sine), k = mix(0.5, 1, go(t, c - 0.2, 0.42, E.o));
    return (
      <>
        <Wait t={t} part="back" />
        <Clip d={disc(L.x, L.y, L.r)}>
          {q < 1 ? <LensGlass t={t} /> : null}
          <g opacity={q} transform={`translate(${L.x} ${L.y}) scale(${k}) translate(-540 -900)`}><Sick t={t} /></g>
        </Clip>
        <LensRim x={L.x} y={L.y} r={L.r} fly={go(t, c - 0.24, 0.36, E.i)} />
      </>
    );
  } },
  // màn nhung khép lại sau lưng anh thợ ốm rồi mở ra thành sân khấu
  second: { pre: 0.2, post: 0.62, draw: (t, c) => (
    <>
      {t < c ? <><Sick t={t} part="back" /><Drapes t={t} /></> : <Second t={t} part="back" />}
      <Second t={t} part="hero" />
    </>
  ) },
  // cái bóng trên bục số hai nhảy thẳng ra ống kính, nắng vàng nổ sau lưng
  chief: { pre: 0.12, post: 0.4, draw: (t, c) => (
    <>
      <Second t={t} />
      <Burst x={mix(690, 540, go(t, c - 0.1, 0.3))} y={mix(1000, 640, go(t, c - 0.1, 0.3))} t={t} a={c - 0.09} d={0.32} bands={["#FFFFFF", "#FFE27A", "#FF9A3C"]} gap={0.04} e={E.i}><Chief t={t} part="back" /></Burst>
      <Chief t={t} part="hero" />
    </>
  ) },
  // mắt sếp liếc sang phải, máy lia theo; cột đá tối lướt qua che chỗ giáp hai cảnh
  shout: { pre: 0.28, post: 0.36, draw: (t, c) => {
    const X = whip(t, c, 0.28, 0.36), w = 1400, seam = 1240 - w * X;
    return (
      <>
        {seam > -190 ? <Clip d={`M-20 -20H${seam}V1940H-20Z`}><g transform={`translate(${(-w * X).toFixed(1)} 0)`}><Chief t={t} /></g></Clip> : null}
        <Clip d={`M${seam} -20H1100V1940H${seam}Z`}><g transform={`translate(${(w * (1 - X)).toFixed(1)} 0)`}><Shout t={t} /></g></Clip>
        <Pillar x={seam} /><Rush t={t} at={c} c="#FFE9B0" back />
      </>
    );
  } },
  // chui qua khung cửa: trong nhà là cả một sa mạc ban ngày
  stone: { pre: 0, post: 0.24, draw: (t) => <Shout t={t} /> },
  // bức tường thư phòng đổ ngửa ra sau như phông sân khấu
  stack: { pre: 0.12, post: 0.52, draw: (t, c) => {
    const p = go(t, c - 0.12, 0.42, E.i), dn = go(t, c - 0.12, 0.34, E.i);
    return (
      <>
        <Stack t={t} part="back" />
        {p < 1 ? <g transform={`translate(540 1330) scale(${1 - 0.14 * p} ${(Math.cos((p * Math.PI) / 2)).toFixed(4)}) translate(-540 -1330)`}><Clip d="M-20 -20H1100V1332H-20Z"><Scribe t={t} part="back" /><rect width={1080} height={1332} fill="#1A0B4A" opacity={0.6 * p} /></Clip><rect x={-20} y={-6} width={1120} height={22} fill="#FFE9B0" /></g> : null}
        <Cam z={mix(1.15, 1, go(t, LEAVE, 0.4))} x={10 * (1 - go(t, LEAVE, 0.4))}>{t < LEAVE + 0.3 ? <P><Clerk t={t} /></P> : null}{dn < 1 ? <P><g transform={`translate(0 ${760 * dn})`}><Table t={t} /></g></P> : null}</Cam>
        <Stack t={t} part="hero" />
        {t < c + 0.26 ? <Cam z={mix(1.15, 1, go(t, LEAVE, 0.4))} x={10 * (1 - go(t, LEAVE, 0.4))}><P><Ledger t={t} /></P></Cam> : null}
      </>
    );
  } },
  // chồng đá bật lên trời, máy ngửa theo từ chiều sang đêm rồi đá vỡ thành 280 ô lịch
  days: { pre: CUT.days - LAUNCH, post: 0.36, draw: (t) => <><Stack t={t} /><Days t={t} part="hero" /></> },
  // máy hạ từ trời xuống: tường lịch trôi khỏi khung, mặt trời ở lại rồi chạy vòng cho ngày đêm tua nhanh
  king: { pre: 0.3, post: 0.45, draw: (t) => <><King t={t} /><Days t={t} part="hero" /></> },
  // mặt trời dừng ở đỉnh, nắng nở ra thành ngôi đền
  feast: { pre: 0.14, post: 0.5, draw: (t, c) => (
    <>
      <King t={t} />
      <Burst x={sun(t).x} y={sun(t).y} t={t} a={c - 0.13} d={0.42} bands={["#FFFBE0", K.gold, "#14808A"]} gap={0.045}><Feast t={t} part="back" /></Burst>
      <Feast t={t} part="hero" />
    </>
  ) },
  // vò bia hạ từ trên đầu xuống bàn, ánh lò bếp ấm nở ra từ miệng vò: về đúng cảnh mở đầu
  you: { pre: 0.28, post: 0.46, draw: (t, c) => (
    <>
      <Feast t={t} part="back" />
      <Burst x={540} y={mix(560, 900, go(t, c - 0.24, 0.5, E.i))} t={t} a={c - 0.16} d={0.42} bands={["#FFF7DD", "#FFC65C", "#F07A3C"]} gap={0.045}><You t={t} part="back" /></Burst>
      <You t={t} part="hero" />
    </>
  ) },
};

const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPTIONS.find((k) => t >= k.start - 0.03 && t < k.end - 0.03);
  if (!c) return null;
  const p = pop(t, c.start - 0.06, 0.18, 1.4);
  return (
    <g transform={`translate(540 1500) scale(${0.86 + 0.14 * clamp(p, 0, 1.2)})`}>
      <text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={c.text.length > 20 ? 82 : 92} fill="#FFF3D8" stroke="#140A34" strokeWidth={25} strokeLinejoin="round" paintOrder="stroke fill">
        {c.text}
      </text>
    </g>
  );
};

export const UbiaFrame: React.FC<{ t: number; caption?: boolean }> = ({ t, caption = true }) => {
  const i = SHOTS.findIndex((s, k) => { const n = SHOTS[k + 1], j = n && JOIN[n.name]; return !n || t < (j ? n.a - j.pre : n.a); });
  const s = SHOTS[i], prev = SHOTS[i - 1];
  // đang ở chỗ nối nào: vào cảnh i, hay từ cảnh i − 1 sang i
  const jIn = JOIN[s.name] && t < s.a + JOIN[s.name].post ? s : null;
  const Scene = SCENES[s.name];
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <rect width={1080} height={1920} fill={K.ink} />
      {jIn && prev ? JOIN[s.name].draw(t, CUT[s.name]) : Scene ? <Scene t={t} /> : null}
      {caption ? <Caption t={t} /> : null}
    </svg>
  );
};

export const UbiaVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: K.ink }}>
      <Audio src={staticFile("ubia/soundtrack.mp3")} />
      <UbiaFrame t={t} />
    </AbsoluteFill>
  );
};

/**
 * Bản giao: mỗi hình chồng n thời điểm trải đều trong đúng khoảng thời gian của nó, nên cú lia có vệt nhoè như máy quay thật.
 * Lớp thứ i đậm 1/(i+1) → chồng lên nhau ra đúng trung bình cộng. n theo từng khung: cảnh lặng 1 lớp, cú lia nhanh tới 12 lớp
 * (scripts/ubia/render.py đo rồi truyền vào).
 */
export const UbiaFine: React.FC<{ n: number | number[] }> = ({ n }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const m = typeof n === "number" ? n : (n[f] ?? 1);
  return (
    <>
      {Array.from({ length: m }, (_, i) => (
        <AbsoluteFill key={i} style={{ backgroundColor: K.ink, opacity: 1 / (i + 1) }}><UbiaFrame t={(f + (i + 0.5) / m) / fps} /></AbsoluteFill>
      ))}
    </>
  );
};

/** Bảng khung hình để soi nhanh: mỗi ô một mốc giây */
export const UbiaSheet: React.FC<{ times: number[]; cols: number }> = ({ times, cols }) => (
  <AbsoluteFill style={{ backgroundColor: "#111", display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 6 }}>
    {times.map((t) => (
      <div key={t} style={{ position: "relative", aspectRatio: "9 / 16", overflow: "hidden" }}>
        <UbiaFrame t={t} />
        <div style={{ position: "absolute", left: 4, top: 2, color: "#fff", background: "#000a", font: "18px monospace", padding: "0 4px" }}>{t.toFixed(2)}</div>
      </div>
    ))}
  </AbsoluteFill>
);
