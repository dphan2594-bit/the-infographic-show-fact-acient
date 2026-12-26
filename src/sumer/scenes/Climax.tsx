import React from "react";
import { CUT, at } from "../beats";
import { Blush, Eyes, Grain, Limb, Mouth, type MouthKind, SaltCube, type V2 } from "../characters";
import { blink, cam, clamp, inn, io, lin, mix, out, pop, range, rnd, rr, shake, tr, wob } from "../motion";
import { Bg, Cloud, Dust, Glow, Pill, Puff, Rays, Ridge, Shadow, Source, Sparkle, Txt, smooth } from "../primitives";
import { Barley, Carved, Cuneiform, Tablet, Wheat } from "../props";
import { C } from "../theme";

const CORAL = [
  ["#D83A72", 0],
  ["#F2607A", 0.34],
  ["#FF977A", 0.66],
  ["#FFC78F", 0.95],
] as const;

/** Mặt mũi tay chân gắn lên bông lúa */
const EarFace: React.FC<{
  t: number;
  seed?: number;
  mouth: MouthKind;
  look?: V2;
  brow?: number;
  y: number;
  s: number;
  open?: number;
  arm: string;
  up?: number;
}> = ({ t, seed = 0, mouth, look = [0, 0], brow = 0, y, s, open, arm, up = 0 }) => (
  <g>
    {[-1, 1].map((k) => (
      <Limb key={k} from={[k * 3, 6]} via={[k * 40, 30 - up * 36]} to={[k * (46 - up * 14), 10 - up * 78]} w={7.5} color={arm} hand={arm} hr={6.4} />
    ))}
    <g transform={`translate(0 ${y}) scale(${s})`}>
      <Eyes gap={52} look={look} open={open ?? blink(t, seed)} brow={brow} browColor="#7A2A22" />
      <Blush y={36} gap={96} s={0.95} color="#FF5F5B" o={0.6} />
      <Mouth y={48} s={0.86} kind={mouth} />
    </g>
  </g>
);

/** Đổ như cây bị chặt: nhanh dần, chạm đất rồi nẩy nhẹ */
const topple = (x: number, dur = 0.3) => (x <= 0 ? 0 : x < dur ? (x / dur) ** 2 : 1 - 0.13 * Math.exp(-(x - dur) * 8) * Math.abs(Math.sin((x - dur) * 12)));

// ───────────── Cảnh 10a: lúa mì gục ─────────────

export const WheatFall: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.wheat;
  const fall = at("s10", "gục") - 0.08;
  const down = topple(t - fall);
  const hit = fall + 0.3;
  const tremble = t < fall ? wob(t, 6) * 0.02 : 0;
  const g = 1254;
  const z = mix(1.12, 1, out(t, a, a + 0.5)) + 0.05 * io(t, hit, CUT.share + 0.4);
  return (
    <g transform={`translate(0 ${shake(t, hit, 14, 8, 8)})`}>
      <g transform={cam(540, 960, z)}>
        <Bg stops={CORAL} />
        <Rays x={560} y={760} n={14} color="#FFE7B8" o={0.17} rot={t * 7} />
        <Cloud x={210} y={330} s={1.1} color="#FFB9A6" shade="#FF9C93" />
        <Cloud x={880} y={470} s={0.8} color="#FFB9A6" shade="#FF9C93" />
        <Ridge y={1010} amp={34} seed={3} n={6} color="#E3526F" />
        <Ridge y={1110} amp={26} seed={14} n={6} color="#C03A67" />
        {/* đồng lúa phía xa đã rụi */}
        {range(15).map((i) => (
          <Wheat key={i} x={24 + i * 75 + rr(i, -14, 14)} y={1168 + rnd(i + 2) * 22} s={0.62} h={150} bend={(rnd(i) - 0.5) * 0.5} wilt={i % 3 === 0 ? 0.9 : 0.25 + 0.6 * io(t, hit + i * 0.02, hit + 0.4)} leaf="#C9713F" />
        ))}
        <Ridge y={1210} amp={10} seed={24} n={6} color="#8E2C5B" />
        <path d={`${smooth(range(13).map((i) => [-200 + i * 124, 1224 + (i % 2 ? 8 : -6)] as const))}L1300 1290Q540 1262 -200 1292Z`} fill={C.salt} />
        <rect x={-600} y={1278} width={2300} height={1500} fill="#7A2352" />
        <g fill="#8E2C5B">
          {range(18).map((i) => (
            <ellipse key={i} cx={rr(i + 3, 0, 1080)} cy={rr(i + 33, 1340, 1880)} rx={rr(i + 63, 18, 60)} ry={rr(i + 93, 9, 18)} />
          ))}
        </g>
        {range(34).map((i) => (
          <Grain key={i} x={rr(i + 7, -20, 1100)} y={1232 + rnd(i + 17) * 34} s={rr(i + 27, 0.8, 1.7)} r={rr(i + 37, -30, 30)} />
        ))}
        {/* lúa mạch đứng nhìn */}
        <Shadow x={196} y={g + 6} rx={90} ry={14} o={0.3} />
        <Barley x={196} y={g} s={2.05} h={150} bend={-0.05 + tremble * 0.7 + 0.03 * wob(t, 0.5)}>
          <EarFace t={t} seed={5} mouth={t > fall + 0.1 ? "o" : "wobble"} look={[1, t > fall ? 0.7 : 0]} brow={-16} y={-58} s={0.44} arm="#178A66" up={t > fall + 0.08 ? 1 : 0} />
        </Barley>
        {/* lúa mì */}
        <Shadow x={470} y={g + 6} rx={mix(110, 60, down)} ry={16} o={0.3} />
        {down > 0.4 ? <Shadow x={800} y={g + 12} rx={230 * down} ry={18} o={0.3 * down} /> : null}
        <Wheat x={470} y={g} s={2.3} h={172} bend={mix(0.05 + tremble, 1.72, down)} leaf="#D9A03A">
          <EarFace
            t={t}
            seed={2}
            mouth={t > fall ? "wobble" : t > a + 0.32 ? "o" : "sad"}
            look={t > fall ? [0, 0] : [0.2, 0.9]}
            brow={-20}
            open={t > hit - 0.05 ? 0.1 : undefined}
            y={-82}
            s={0.5}
            arm="#D9A03A"
            up={t > fall - 0.1 && t < hit ? 1 : 0}
          />
        </Wheat>
        <SaltCube x={632} y={1206} s={0.44} t={t} seed={1} mood="evil" look={[-0.4, -0.6]} armL={[-150, -40]} armR={[160, -60]} r={wob(t, 2.4) * 4} />
        <SaltCube x={352} y={1212} s={0.36} t={t} seed={4} mood="sly" look={[0.8, -0.8]} r={-wob(t, 2.1) * 4} />
        <Puff x={830} y={1236} p={clamp((t - hit) / 0.6)} color="#FFD9C2" r={240} size={60} n={16} flat={0.26} />
        <Dust t={t} n={16} seed={51} colors={["#FFE7B8", "#FFB9A6"]} o={0.6} h={1100} />
      </g>
    </g>
  );
};

// ───────────── Cảnh 10b: 100 thửa ruộng, lúa mì biến mất ─────────────

const N = 80;
const cell = (i: number) => [540 + ((i % 10) - 4.5) * N, 604 + Math.floor(i / 10) * N] as const;
const KEEP = [42, 63];
const WHEAT = range(100).filter((i) => i % 10 < 5);
const ORDER = WHEAT.filter((i) => !KEEP.includes(i)).sort((p, q) => rnd(p * 1.7 + 2) - rnd(q * 1.7 + 2));

/** Số đo Jacobsen & Adams: 3500 TCN ≈ 1/2, 2500 TCN ≈ 1/6, 2100 TCN dưới 2% — nội suy thẳng giữa các mốc */
const shareAt = (year: number) => (year >= 2500 ? mix(50, 16.7, (3500 - year) / 1000) : mix(16.7, 2, (2500 - year) / 400));
const yearOf = (share: number) => (share >= 16.7 ? 3500 - (1000 * (50 - share)) / 33.3 : 2500 - (400 * (16.7 - share)) / 14.7);
const RUN = [at("s10", "đồng") + 0.12, at("s10", "hai") - 0.06] as const;
const flipAt = (k: number) => mix(RUN[0], RUN[1], (3500 - yearOf(49.5 - k)) / 1400);

export const SHARE_FLIPS = ORDER.map((_, k) => flipAt(k));

const Tile: React.FC<{ wheat: boolean }> = ({ wheat }) => {
  const ear = wheat ? "#9C4A1A" : "#BFF3D6";
  return (
    <g>
      <rect x={-36} y={-36} width={72} height={72} rx={17} fill={wheat ? C.wheat : C.barley} />
      <path d="M-36 14H36V19A17 17 0 0 1 19 36H-19A17 17 0 0 1 -36 19Z" fill={wheat ? C.wheatDark : C.barleyDark} />
      <path d="M0 29V-4" stroke={ear} strokeWidth={4.5} strokeLinecap="round" />
      {wheat ? (
        <g fill={ear}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${8 - i * 11.5})`}>
              <ellipse cx={-7.5} cy={-3} rx={5.4} ry={8.6} transform="rotate(-26 -7.5 -3)" />
              <ellipse cx={7.5} cy={-3} rx={5.4} ry={8.6} transform="rotate(26 7.5 -3)" />
            </g>
          ))}
          <ellipse cx={0} cy={-24} rx={5} ry={7.6} />
        </g>
      ) : (
        <g>
          <path d="M0 2L-15 -28M0 2L15 -28M0 -6V-31" stroke={ear} strokeWidth={3} strokeLinecap="round" />
          <g fill={ear}>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0 ${12 - i * 8.5})`}>
                <ellipse cx={-4.6} cy={-2} rx={3.8} ry={6.4} transform="rotate(-20 -4.6 -2)" />
                <ellipse cx={4.6} cy={-2} rx={3.8} ry={6.4} transform="rotate(20 4.6 -2)" />
              </g>
            ))}
          </g>
        </g>
      )}
    </g>
  );
};

const DIVE = 57; // ô lúa mạch mà máy quay lao vào

export const Share: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.share;
  const year = Math.round(mix(3500, 2100, lin(t, RUN[0], RUN[1])) / 10) * 10;
  const share = shareAt(mix(3500, 2100, lin(t, RUN[0], RUN[1])));
  const done = t >= RUN[1];
  const punch = pop(t, RUN[1], 0.4, 3);
  const enter = pop(t, a - 0.02, 0.44, 1.2);
  const dive = inn(t, CUT.barley - 0.42, CUT.barley - 0.03);
  const [dx, dy] = cell(DIVE);
  const z = Math.exp(Math.log(34) * dive) * (1 + 0.025 * lin(t, a, CUT.barley));
  return (
    <g>
      <Bg stops={CORAL} />
      <Rays x={540} y={800} n={14} color="#FFE7B8" o={0.17} rot={t * 7} />
      <Dust t={t} n={26} seed={52} colors={["#FFE7B8", "#FFB9A6", "#8E2C5B"]} o={0.6} />
      <g transform={cam(mix(540, dx, clamp(dive * 3)), mix(960, dy, clamp(dive * 3)), z)}>
        <g transform={`translate(540 ${mix(2300, 800, clamp(enter, 0, 1.2))}) rotate(${(1 - clamp(enter)) * -7}) translate(-540 -800)`}>
          <rect x={86} y={268} width={908} height={1106} rx={58} fill="#7A1F4E" opacity={0.45} />
          <rect x={86} y={246} width={908} height={1106} rx={58} fill="#35124F" />
          <rect x={86} y={246} width={908} height={250} rx={58} fill="#471A66" />
          <rect x={86} y={430} width={908} height={70} fill="#471A66" />
          <Txt x={540} y={336} size={44} fill="#E9C6F2" w={700}>
            Cứ 100 phần lúa trồng ở Sumer
          </Txt>
          <g transform="translate(176 428)">
            <Tile wheat />
          </g>
          <Txt x={228} y={446} size={54} anchor="start">
            lúa mì
          </Txt>
          <g transform={`translate(498 ${done ? 430 : 430}) scale(${done ? 0.86 + 0.2 * punch : 1 + 0.12 * Math.max(0, 1 - Math.abs(t - at("s10", "nửa") - 0.12) / 0.2)})`}>
            <Txt x={0} y={36} size={106} fill="#FFD45E">
              {done ? "<2%" : `${Math.round(share)}%`}
            </Txt>
          </g>
          <g transform="translate(676 428)">
            <Tile wheat={false} />
          </g>
          <Txt x={728} y={446} size={54} anchor="start">
            lúa mạch
          </Txt>
          {range(100).map((i) => {
            const [x, y] = cell(i);
            const k = ORDER.indexOf(i);
            const isW = i % 10 < 5;
            const born = pop(t, a + 0.1 + (Math.abs((i % 10) - 4.5) + Math.abs(Math.floor(i / 10) - 4.5)) * 0.024, 0.28, 1.4);
            const f = k >= 0 ? lin(t, flipAt(k) - 0.09, flipAt(k) + 0.13) : 0;
            const kept = KEEP.includes(i) && done;
            // "nửa cánh đồng": nửa bên lúa mì nhún lên một nhịp
            const half = isW ? 0.1 * Math.max(0, 1 - Math.abs(t - at("s10", "nửa") - 0.1 - (i % 10) * 0.02) / 0.16) : 0;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${born * (1 + half) * Math.max(0.02, Math.abs(1 - f * 2)) * (kept ? 1 + 0.24 * punch : 1)} ${born * (1 + half) * (kept ? 1 + 0.24 * punch : 1)})`}>
                <Tile wheat={isW && f < 0.5} />
              </g>
            );
          })}
          {done
            ? KEEP.map((i, k) => {
                const [x, y] = cell(i);
                const q = ((t - RUN[1]) * 1.5 + k * 0.2) % 1;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={52 + q * 46} fill="none" stroke="#FFD45E" strokeWidth={9 * (1 - q)} />
                    {[0, 1, 2].map((j) => (
                      <Sparkle key={j} x={x + Math.cos(j * 2.1 + k) * 62} y={y + Math.sin(j * 2.1 + k) * 62} r={17 * (0.6 + 0.4 * wob(t, 1.6, j + k))} color="#FFF0CF" />
                    ))}
                    <g transform={tr(x, y, 1.24 * clamp(punch, 0, 1.3))}>
                      <Tile wheat />
                    </g>
                  </g>
                );
              })
            : null}
        </g>
      </g>
      <g opacity={1 - clamp(dive * 6)}>
        <Pill x={250} y={238} s={pop(t, a + 0.3, 0.36)} text={`${year} TCN`} size={62} bg="#FFD27A" fg="#5B1F2E" width={326} />
        <Source p={out(t, a + 0.5, a + 0.85) * (1 - inn(t, CUT.barley - 0.4, CUT.barley - 0.2))} text="Jacobsen & Adams, Science 1958" bg="#5B1436" />
      </g>
    </g>
  );
};

// ───────────── Cảnh 11a: tới lượt lúa mạch ─────────────

const GREEN = [
  ["#1C9673", 0],
  ["#22A37A", 0.3],
  ["#4CC996", 0.66],
  ["#A5E8B8", 0.95],
] as const;

const BarleyHero: React.FC<{ t: number; x: number; y: number; s: number; calm?: boolean }> = ({ t, x, y, s, calm }) => {
  const gulp = at("s11", "mạch") - 0.04;
  return (
    <Barley x={x} y={y} s={s} h={172} bend={-0.03 + 0.03 * wob(t, 0.6) + (calm ? 0 : wob(t, 7) * 0.012)}>
      <EarFace t={t} seed={5} mouth={t > gulp ? "wobble" : "o"} look={calm ? [0, 0.8] : [wob(t, 1.15), 0.7]} brow={-20} y={-58} s={0.44} arm="#178A66" up={0.3} />
    </Barley>
  );
};

export const BarleyTurn: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.barley;
  const g = 1254;
  const creep = out(t, a + 0.05, a + 0.7);
  const leave = io(t, CUT.ledger - 0.1, CUT.ledger + 0.3);
  return (
    <g>
      <Bg stops={GREEN} />
      <Rays x={540} y={720} n={14} color="#D8FFE6" o={0.16} rot={-t * 7} />
      <Glow x={540} y={760} r={620} color="#D8FFE6" o={0.4} />
      <Dust t={t} n={22} seed={53} colors={["#D8FFE6", "#FFE08A"]} o={0.6} h={1100} />
      <Ridge y={1070} amp={26} seed={33} n={6} color="#2FB184" />
      {range(17).map((i) => (
        <Barley key={i} x={i * 68 + rr(i, -14, 14)} y={1190 + rnd(i) * 20} s={0.62} h={150} bend={-0.1 + wob(t, 0.3, i) * 0.06} wilt={0.15} />
      ))}
      <Ridge y={1206} amp={12} seed={43} n={6} color="#17805F" />
      <path d={`${smooth(range(13).map((i) => [-200 + i * 124, 1236 - 14 * creep + (i % 2 ? 7 : -6)] as const))}L1300 1300Q540 1270 -200 1300Z`} fill={C.salt} />
      <rect x={-600} y={1280} width={2300} height={1500} fill="#0F6148" />
      <g fill="#17805F">
        {range(18).map((i) => (
          <ellipse key={i} cx={rr(i + 5, 0, 1080)} cy={rr(i + 35, 1340, 1880)} rx={rr(i + 65, 18, 60)} ry={rr(i + 95, 9, 18)} />
        ))}
      </g>
      {range(30).map((i) => (
        <Grain key={i} x={rr(i + 9, -20, 1100)} y={1234 + rnd(i + 19) * 30} s={rr(i + 29, 0.8, 1.7) * creep} r={rr(i + 39, -30, 30)} />
      ))}
      <Shadow x={540} y={g + 6} rx={120} ry={16} o={0.3} />
      {[
        [-150, 178, 0.92, 1.1, 0],
        [-330, 26, 0.66, 1.2, 2],
        [1230, 896, 1.0, -1.1, 1],
        [1400, 1052, 0.7, -1.2, 3],
      ].map(([x0, x1, s, look, sd]) => (
        <SaltCube
          key={sd}
          x={mix(x0, x1, creep)}
          y={g - 128 * s - Math.abs(wob(t, 1.6, sd)) * 24 * (1 - creep * 0.6)}
          s={s}
          t={t}
          seed={sd}
          mood="evil"
          look={[look, -0.5]}
          r={wob(t, 1.6, sd) * 5}
          armL={[-150, -46]}
          armR={[168, -60]}
          shadow
        />
      ))}
      {leave < 1 ? <BarleyHero t={t} x={540} y={g} s={2.6 * mix(0.86, 1, pop(t, a + 0.02, 0.34))} /> : null}
      {/* mồ hôi */}
      {range(6).map((i) => {
        const ph = ((t * 1.7 + i / 6) % 1 + 1) % 1;
        const k = i % 2 ? 1 : -1;
        return <path key={i} transform={tr(540 + k * (74 + ph * 74), 560 + ph * ph * 190 - ph * 60, 0.15 * Math.sin(ph * Math.PI), k * 30)} d="M0 -142C34 -86 96 -30 96 36A96 96 0 0 1 -96 36C-96 -30 -34 -86 0 -142Z" fill="#E4FAFF" />;
      })}
    </g>
  );
};

// ───────────── Cảnh 11b: sổ sách trên đất sét ─────────────

export const IMPACT = at("s11", "hai") - 0.02;
export const SHATTER = CUT.doubt - 0.1;

const YIELD = [
  { x: -276, v: 2537, year: "2400 TCN", label: "2.537", t0: at("s11", "sổ") - 0.06 },
  { x: 0, v: 1460, year: "2100 TCN", label: "1.460", t0: at("s11", "đất") - 0.06 },
  { x: 276, v: 897, year: "1700 TCN", label: "897", t0: at("s11", "thu") - 0.02 },
];
export const BAR_TIMES = YIELD.map((k) => k.t0);
const BASE = 342;
const TALL = 500;

const HIT: V2 = [150, -92];
const CRACKS: readonly (readonly V2[])[] = [
  [HIT, [40, -190], [-60, -330], [-150, -400], [-190, -540]],
  [HIT, [-40, -60], [-200, -10], [-300, 60], [-470, 90]],
  [HIT, [80, 60], [30, 200], [-60, 330], [-90, 540]],
  [HIT, [270, -10], [330, 120], [370, 300], [470, 380]],
  [HIT, [280, -170], [360, -190], [470, -260]],
  [HIT, [210, -230], [250, -380], [300, -540]],
];

const LedgerFace: React.FC<{ t: number }> = ({ t }) => {
  const arrow = out(t, at("s11", "mất") - 0.04, at("s11", "gần") + 0.14);
  const top3 = BASE - (897 / 2537) * TALL;
  const crack = clamp((t - IMPACT) / 0.12);
  const leak = io(t, IMPACT + 0.25, IMPACT + 1.0);
  const stamp = clamp((t - IMPACT + 0.1) / 0.1);
  return (
    <g>
      <Cuneiform x={-392} y={-478} w={784} rows={1} s={1.1} c="#B4623F" seed={3} reveal={lin(t, CUT.ledger, CUT.ledger + 0.6)} />
      <Carved x={0} y={-352} size={70}>
        THU HOẠCH LÚA MẠCH
      </Carved>
      <Carved x={0} y={-292} size={44} c="#8A3A34">
        lít trên mỗi héc-ta
      </Carved>
      <path d={`M-410 ${BASE}H410`} stroke="#8A3A34" strokeWidth={12} strokeLinecap="round" />
      {YIELD.map((k, i) => {
        const p = out(t, k.t0, k.t0 + 0.4);
        const over = pop(t, k.t0 + 0.02, 0.42, 1.5);
        const h = (k.v / 2537) * TALL * clamp(over, 0, 1.2);
        return p > 0 ? (
          <g key={i}>
            <path d={`M${k.x - 78} ${BASE - 6}V${BASE - h + 24}Q${k.x - 78} ${BASE - h} ${k.x - 54} ${BASE - h}H${k.x + 54}Q${k.x + 78} ${BASE - h} ${k.x + 78} ${BASE - h + 24}V${BASE - 6}Z`} fill="#6B2233" />
            <path d={`M${k.x + 26} ${BASE - 6}V${BASE - h}H${k.x + 54}Q${k.x + 78} ${BASE - h} ${k.x + 78} ${BASE - h + 24}V${BASE - 6}Z`} fill="#53182B" />
            {h > 60
              ? range(Math.floor((h - 30) / 62)).map((j) => (
                  <g key={j} transform={`translate(${k.x - 12} ${BASE - 34 - j * 62}) scale(0.86)`} opacity={0.9}>
                    <path d="M0 6L-22 -30M0 6L22 -30M0 0V-36" stroke="#E0A04E" strokeWidth={4} strokeLinecap="round" />
                    {[0, 1, 2].map((q) => (
                      <g key={q} transform={`translate(0 ${12 - q * 11})`} fill="#FFC965">
                        <ellipse cx={-7} rx={5.4} ry={9} transform="rotate(-20 -7 0)" />
                        <ellipse cx={7} rx={5.4} ry={9} transform="rotate(20 7 0)" />
                      </g>
                    ))}
                  </g>
                ))
              : null}
            <g opacity={p}>
              <Carved x={k.x} y={BASE - h - 22} size={76}>
                {k.label}
              </Carved>
              <Carved x={k.x} y={BASE + 62} size={48} c="#8A3A34">
                {k.year}
              </Carved>
            </g>
          </g>
        ) : null;
      })}
      <Cuneiform x={-340} y={452} w={680} rows={1} s={1.05} c="#B4623F" seed={8} reveal={lin(t, CUT.ledger + 0.2, CUT.ledger + 0.9)} />
      {/* phần đã mất */}
      {arrow > 0 ? (
        <g>
          <path d={`M-190 ${BASE - TALL}H${mix(-190, 372, clamp(arrow * 1.6))}`} stroke="#C2283F" strokeWidth={9} strokeLinecap="round" strokeDasharray="4 22" />
          {arrow > 0.5 ? (
            <g>
              <path d={`M276 ${BASE - TALL + 16}V${mix(BASE - TALL + 16, top3 - 128, clamp(arrow * 2 - 1))}`} stroke="#C2283F" strokeWidth={20} strokeLinecap="round" />
              <path transform={`translate(276 ${mix(BASE - TALL + 16, top3 - 116, clamp(arrow * 2 - 1))})`} d="M-40 -34L0 20L40 -34Z" fill="#C2283F" stroke="#C2283F" strokeWidth={10} strokeLinejoin="round" />
            </g>
          ) : null}
        </g>
      ) : null}
      {/* vết nứt, muối rỉ ra */}
      {crack > 0
        ? CRACKS.map((c, i) => {
            const d = c.map((q, j) => `${j ? "L" : "M"}${q[0]} ${q[1]}`).join("");
            return (
              <g key={i} fill="none" strokeLinejoin="round" strokeLinecap="round">
                <path d={d} pathLength={1} stroke="#53182B" strokeWidth={13} strokeDasharray={`${crack} 2`} />
                <path d={d} pathLength={1} stroke={C.salt} strokeWidth={9 * clamp(leak * 1.5)} strokeDasharray={`${leak} 2`} />
              </g>
            );
          })
        : null}
      <Puff x={HIT[0]} y={HIT[1] - 60} p={clamp((t - IMPACT + 0.02) / 0.7)} color={C.salt} r={560} size={74} n={18} flat={0.86} seed={12} />
      {/* con dấu −65% */}
      {stamp > 0 ? (
        <g transform={`translate(${HIT[0] + 22} ${HIT[1] - 76}) rotate(-7) scale(${mix(3, 0.88, stamp) + shake(t, IMPACT, 0.1, 4, 7)})`} opacity={clamp(stamp * 2)}>
          <rect x={-262} y={-116} width={524} height={256} rx={54} fill="#53182B" opacity={0.4} />
          <rect x={-262} y={-134} width={524} height={256} rx={54} fill={C.red} />
          <path d="M120 -134H208Q262 -134 262 -80V68Q262 122 208 122H70Q170 0 120 -134Z" fill="#CF2A4C" />
          <rect x={-240} y={-112} width={480} height={212} rx={38} fill="none" stroke={C.cream} strokeWidth={9} />
          <Txt x={0} y={58} size={190} fill={C.cream}>
            −65%
          </Txt>
        </g>
      ) : null}
    </g>
  );
};

/** Các mảnh vỡ: quạt tam giác toả từ điểm bị giáng, mỗi mảnh rơi một kiểu */
const EDGE: readonly V2[] = [
  [-190, -600],
  [-560, -600],
  [-560, 90],
  [-560, 640],
  [-90, 640],
  [560, 640],
  [560, 380],
  [560, -260],
  [560, -600],
  [300, -600],
];

export const Ledger: React.FC<{ t: number }> = ({ t }) => {
  const a = CUT.ledger;
  const enter = pop(t, a - 0.02, 0.46, 1.3);
  const jolt = shake(t, IMPACT, 34, 7, 6);
  const jx = shake(t, IMPACT, 20, 9, 6);
  const zoom = 1 + 0.02 * lin(t, a, IMPACT) + 0.055 * io(t, IMPACT, IMPACT + 0.12) + 0.03 * lin(t, IMPACT, SHATTER);
  const broken = t >= SHATTER;
  const x = 540;
  const y = mix(2500, 786, clamp(enter, 0, 1.2));
  const r = mix(16, -1.4, clamp(enter, 0, 1.15)) + (t < IMPACT ? 0 : 1.2);
  const move = io(t, a - 0.1, a + 0.34);
  return (
    <g transform={`translate(${jx} ${jolt})`}>
      <g transform={cam(540, 800, zoom, 540, 800)}>
        {!broken ? (
          <g>
            <Tablet x={x} y={y} w={914} h={1100} r={r}>
              <LedgerFace t={t} />
            </Tablet>
            {/* bông lúa mạch thu nhỏ, hoá thành cột đầu tiên */}
            {move > 0 && t < YIELD[0].t0 + 0.1 ? <BarleyHero t={t} x={mix(540, 264, move)} y={mix(1254, 1124, move)} s={mix(2.6, 0.9, move) * (1 - inn(t, YIELD[0].t0 - 0.06, YIELD[0].t0 + 0.1))} calm /> : null}
          </g>
        ) : (
          EDGE.map((e, i) => {
            const f = EDGE[(i + 1) % EDGE.length];
            const u = t - SHATTER;
            const cx = (HIT[0] + e[0] + f[0]) / 3;
            const cy = (HIT[1] + e[1] + f[1]) / 3;
            const ang = Math.atan2(cy - HIT[1], cx - HIT[0]);
            const d = rr(i + 4, 700, 1250) * u;
            return (
              <g key={i} transform={`translate(${Math.cos(ang) * d} ${Math.sin(ang) * d + 2600 * u * u}) rotate(${rr(i + 9, -160, 160) * u} ${x + cx} ${y + cy})`}>
                <clipPath id={`shard${i}`}>
                  <path transform={`translate(${x} ${y}) rotate(${r})`} d={`M${HIT[0]} ${HIT[1]}L${e[0]} ${e[1]}L${f[0]} ${f[1]}Z`} />
                </clipPath>
                <g clipPath={`url(#shard${i})`}>
                  <Tablet x={x} y={y} w={914} h={1100} r={r} shadow={false}>
                    <LedgerFace t={t} />
                  </Tablet>
                </g>
              </g>
            );
          })
        )}
        {/* bụi muối bắn ra lúc giáng dấu */}
        {t > IMPACT
          ? range(26).map((i) => {
              const u = t - IMPACT;
              const g = rr(i + 70, 0, Math.PI * 2);
              return u < 1.1 ? (
                <Grain key={i} x={x + HIT[0] + Math.cos(g) * (270 + rr(i + 90, 500, 1100) * u)} y={y + HIT[1] + Math.sin(g) * (150 + rr(i + 110, 500, 1100) * u) + 1500 * u * u} s={rr(i + 130, 1.1, 2.6)} r={u * 500 * (i % 2 ? 1 : -1)} />
              ) : null;
            })
          : null}
        {/* muối chảy xuống từ khe nứt */}
        {t > IMPACT + 0.5 && !broken
          ? range(30).map((i) => {
              const u = ((t * 1.25 + rnd(i * 3)) % 1 + 1) % 1;
              const src = CRACKS[i % 4][2 + (i % 3)];
              return <Grain key={i} x={x + src[0] + rr(i, -12, 12)} y={y + src[1] + 900 * u * u} s={rr(i + 5, 0.7, 1.5) * clamp((t - IMPACT - 0.5) * 3)} r={u * 300} />;
            })
          : null}
      </g>
      <Source p={out(t, a + 0.4, a + 0.75) * (1 - inn(t, SHATTER - 0.3, SHATTER - 0.05))} text="Jacobsen & Adams, Science 1958" bg="#0B3B2C" />
    </g>
  );
};
