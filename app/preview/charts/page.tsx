"use client";

/**
 * Chart-style gallery for picking the visualization we use in:
 *   - Solo session thumbnails (2-up, ~160x160)
 *   - Calendar day cells (7-col grid, ~40x40)
 *
 * Every variant renders the SAME sample so comparisons are honest.
 */

const SAMPLE = { comfort: 78, equanimity: 72, clarity: 65 };

const COLOR = {
  comfort: "#34c759",
  equanimity: "#7b5fff",
  clarity: "#00b8d4",
};

export default function ChartPreviewPage() {
  return (
    <div className="min-h-screen bg-[#0a0813] text-white">
      <div className="mx-auto max-w-[420px] px-[20px] pt-[40px] pb-[80px]">
        <h1 className="text-[24px] font-bold tracking-[-0.4px]">
          차트 스타일 비교
        </h1>
        <p className="mt-[6px] text-[13px] text-white/55">
          같은 샘플(편안함 78 · 평정심 72 · 명료함 65)로 렌더.
        </p>

        <h2 className="mt-[28px] text-[17px] font-semibold tracking-[-0.2px]">
          셀프 세션 썸네일 (162×162)
        </h2>
        <p className="mt-[4px] text-[12px] text-white/45">
          지금 보시는 디자인은 A 입니다.
        </p>

        <div className="mt-[18px] grid grid-cols-2 gap-[12px]">
          <ThumbWrap id="A" label="세로 바 (현재)">
            <ThumbA {...SAMPLE} />
          </ThumbWrap>
          <ThumbWrap id="B" label="도넛 게이지 3개">
            <ThumbB {...SAMPLE} />
          </ThumbWrap>
          <ThumbWrap id="C" label="레이더 (삼각형)">
            <ThumbC {...SAMPLE} />
          </ThumbWrap>
          <ThumbWrap id="D" label="가로 프로그레스">
            <ThumbD {...SAMPLE} />
          </ThumbWrap>
          <ThumbWrap id="E" label="겹친 링 (Apple)">
            <ThumbE {...SAMPLE} />
          </ThumbWrap>
          <ThumbWrap id="F" label="반원 게이지">
            <ThumbF {...SAMPLE} />
          </ThumbWrap>
        </div>

        <h2 className="mt-[44px] text-[17px] font-semibold tracking-[-0.2px]">
          달력 셀 (≈36×36)
        </h2>
        <p className="mt-[4px] text-[12px] text-white/45">
          흰 카드 안에 놓일 걸 가정한 미니 비주얼. 지금은 G 입니다.
        </p>

        <div className="mt-[18px] bg-white rounded-[16px] p-[16px]">
          <div className="grid grid-cols-5 gap-[14px]">
            <CellWrap id="G" label="세로 바 (현재)">
              <CellG {...SAMPLE} />
            </CellWrap>
            <CellWrap id="H" label="점 3개">
              <CellH {...SAMPLE} />
            </CellWrap>
            <CellWrap id="I" label="미니 링">
              <CellI {...SAMPLE} />
            </CellWrap>
            <CellWrap id="J" label="가로 스택">
              <CellJ {...SAMPLE} />
            </CellWrap>
            <CellWrap id="K" label="그라데이션 타일">
              <CellK {...SAMPLE} />
            </CellWrap>
          </div>
        </div>

        <div className="mt-[36px] rounded-[14px] p-[14px] text-[12px] text-white/60 bg-white/5">
          <b className="text-white/80">선택 방법:</b> 각 옵션에 A~K 라벨이 붙어 있어요.
          마음에 드는 걸 “썸네일 D, 달력 I 로 가자” 식으로 말씀해주시면 적용하겠습니다.
          조합도 자유롭게 가능.
        </div>
      </div>
    </div>
  );
}

/* ======================================================================
 *  THUMBNAIL VARIANTS (~162×162, dark tile)
 * ==================================================================== */

type V = { comfort: number; equanimity: number; clarity: number };

function ThumbWrap({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <div
        className="relative w-full aspect-square rounded-[16px] overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #201c2f 0%, #14111c 100%)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="absolute top-[8px] left-[8px] h-[18px] px-[6px] rounded-full flex items-center"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <span className="text-[10px] font-bold tracking-[0.5px] text-white/85">
            {id}
          </span>
        </div>
        {children}
      </div>
      <p className="mt-[8px] text-[12.5px] text-white/80 font-medium">
        {label}
      </p>
    </div>
  );
}

/** A — 3 vertical bars (current). */
function ThumbA(v: V) {
  const bars = toBars(v);
  return (
    <div className="absolute inset-0 flex flex-col justify-end px-[14px] pt-[32px] pb-[12px]">
      <div className="flex items-end justify-between flex-1 gap-[8px]">
        {bars.map((b) => {
          const h = Math.max(16, (b.value / 100) * 100);
          return (
            <div key={b.label} className="flex-1 flex flex-col items-center justify-end gap-[6px] h-full">
              <span className="text-[11px] font-bold tabular-nums" style={{ color: b.color }}>
                {b.value}
              </span>
              <div
                className="w-full rounded-[4px]"
                style={{
                  height: `${h}%`,
                  background: `linear-gradient(180deg, ${b.color} 0%, ${b.color}cc 100%)`,
                  boxShadow: `0 2px 10px ${b.color}55`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-[8px] flex justify-between">
        {bars.map((b) => (
          <span key={b.label} className="flex-1 text-[9.5px] text-center text-white/55">
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** B — 3 donut gauges side by side. */
function ThumbB(v: V) {
  const items = toBars(v);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-[14px] pt-[18px] pb-[12px] gap-[10px]">
      <div className="flex items-center justify-between w-full">
        {items.map((b) => (
          <div key={b.label} className="flex flex-col items-center gap-[4px]">
            <Donut value={b.value} color={b.color} size={42} />
            <span className="text-[9.5px] text-white/60">{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Donut({ value, color, size = 44 }: { value: number; color: string; size?: number }) {
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  const cx = size / 2;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={cx} cy={cx} r={r} stroke={`${color}22`} strokeWidth="4" fill="none" />
      <circle
        cx={cx}
        cy={cx}
        r={r}
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`}
        fill="none"
      />
      <text
        x={cx}
        y={cx}
        textAnchor="middle"
        dominantBaseline="central"
        className="rotate-90"
        style={{ transformOrigin: `${cx}px ${cx}px` }}
        fontSize="11"
        fontWeight="700"
        fill="#fff"
      >
        {value}
      </text>
    </svg>
  );
}

/** C — radar/triangle chart. */
function ThumbC(v: V) {
  const size = 140;
  const cx = size / 2;
  const cy = size / 2 + 2;
  const r = 46;
  const pts = triPoints(v, cx, cy, r);
  const outer = triPoints({ comfort: 100, equanimity: 100, clarity: 100 }, cx, cy, r);
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="C-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={COLOR.comfort} stopOpacity="0.5" />
            <stop offset="50%" stopColor={COLOR.equanimity} stopOpacity="0.5" />
            <stop offset="100%" stopColor={COLOR.clarity} stopOpacity="0.5" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((s) => (
          <polygon
            key={s}
            points={triPoints(
              { comfort: 100 * s, equanimity: 100 * s, clarity: 100 * s },
              cx,
              cy,
              r,
            )
              .map((p) => `${p.x},${p.y}`)
              .join(" ")}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        ))}
        <polygon
          points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="url(#C-fill)"
          stroke="white"
          strokeOpacity="0.4"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill={[COLOR.comfort, COLOR.equanimity, COLOR.clarity][i]} />
        ))}
        {outer.map((p, i) => {
          const labels = ["편안함", "평정심", "명료함"];
          const dx = (p.x - cx) * 1.25;
          const dy = (p.y - cy) * 1.25;
          return (
            <text
              key={i}
              x={cx + dx}
              y={cy + dy}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="9"
              fill="rgba(255,255,255,0.55)"
            >
              {labels[i]}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function triPoints(v: V, cx: number, cy: number, r: number) {
  // 3 vertices at 12/4/8 o'clock
  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  const vals = [v.comfort, v.equanimity, v.clarity];
  return vals.map((val, i) => ({
    x: cx + Math.cos(angles[i]) * r * (val / 100),
    y: cy + Math.sin(angles[i]) * r * (val / 100),
  }));
}

/** D — horizontal progress bars stacked. */
function ThumbD(v: V) {
  const bars = toBars(v);
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-[16px] gap-[14px]">
      {bars.map((b) => (
        <div key={b.label} className="flex flex-col gap-[6px]">
          <div className="flex items-baseline justify-between">
            <span className="text-[10.5px] text-white/75">{b.label}</span>
            <span className="text-[12px] font-bold tabular-nums" style={{ color: b.color }}>
              {b.value}
            </span>
          </div>
          <div className="h-[6px] rounded-full overflow-hidden" style={{ background: `${b.color}22` }}>
            <div
              style={{
                width: `${b.value}%`,
                height: "100%",
                background: b.color,
                boxShadow: `0 0 8px ${b.color}66`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** E — Apple-Watch style concentric rings. */
function ThumbE(v: V) {
  const size = 130;
  const cx = size / 2;
  const strokes = [
    { r: 54, value: v.comfort, color: COLOR.comfort, w: 10 },
    { r: 40, value: v.equanimity, color: COLOR.equanimity, w: 10 },
    { r: 26, value: v.clarity, color: COLOR.clarity, w: 10 },
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {strokes.map((s) => {
          const c = 2 * Math.PI * s.r;
          return (
            <g key={s.r}>
              <circle cx={cx} cy={cx} r={s.r} stroke={`${s.color}26`} strokeWidth={s.w} fill="none" />
              <circle
                cx={cx}
                cy={cx}
                r={s.r}
                stroke={s.color}
                strokeWidth={s.w}
                strokeLinecap="round"
                strokeDasharray={`${(c * s.value) / 100} ${c}`}
                fill="none"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** F — 3 half-donut gauges stacked vertically. */
function ThumbF(v: V) {
  const bars = toBars(v);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[4px] px-[10px]">
      {bars.map((b) => (
        <HalfGauge key={b.label} value={b.value} color={b.color} label={b.label} />
      ))}
    </div>
  );
}

function HalfGauge({ value, color, label }: { value: number; color: string; label: string }) {
  const w = 120;
  const h = 30;
  const r = 14;
  const cx = w / 2;
  const cy = h - 4;
  const start = { x: cx - r * 2, y: cy };
  const end = { x: cx + r * 2, y: cy };
  const progressAngle = Math.PI * (value / 100);
  const px = cx - r * 2 * Math.cos(progressAngle);
  const py = cy - r * 2 * Math.sin(progressAngle);

  return (
    <div className="flex items-center gap-[8px] w-full">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <path
          d={`M ${start.x} ${start.y} A ${r * 2} ${r * 2} 0 0 1 ${end.x} ${end.y}`}
          stroke={`${color}33`}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${start.x} ${start.y} A ${r * 2} ${r * 2} 0 0 1 ${px} ${py}`}
          stroke={color}
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[9.5px] text-white/65 w-[34px] shrink-0">{label}</span>
      <span className="text-[11px] font-bold tabular-nums" style={{ color }}>
        {value}
      </span>
    </div>
  );
}

/* ======================================================================
 *  CALENDAR CELL VARIANTS (~36×36, on white card)
 * ==================================================================== */

function CellWrap({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-[6px]">
      <div className="flex flex-col items-center gap-[3px]">
        <span className="text-[12px] font-semibold text-black/80 tabular-nums">15</span>
        {children}
      </div>
      <span className="text-[9px] text-black/60 text-center tracking-[-0.1px]">
        <b className="text-black/80">{id}</b> {label}
      </span>
    </div>
  );
}

/** G — 3 tiny vertical bars (current). */
function CellG(v: V) {
  const bars = toBars(v);
  const MAX_H = 26;
  return (
    <div className="flex items-end justify-center gap-[3px]" style={{ height: MAX_H }}>
      {bars.map((b) => (
        <span
          key={b.label}
          style={{
            width: 4,
            height: Math.round((b.value / 100) * MAX_H),
            background: b.color,
            borderRadius: 2,
            display: "block",
          }}
        />
      ))}
    </div>
  );
}

/** H — 3 dots sized by value. */
function CellH(v: V) {
  const bars = toBars(v);
  return (
    <div className="flex items-end justify-center gap-[3px]" style={{ height: 26 }}>
      {bars.map((b) => {
        const size = 6 + Math.round((b.value / 100) * 12);
        return (
          <span
            key={b.label}
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              background: b.color,
              display: "block",
              boxShadow: `0 0 6px ${b.color}55`,
            }}
          />
        );
      })}
    </div>
  );
}

/** I — mini concentric rings. */
function CellI(v: V) {
  const size = 28;
  const cx = size / 2;
  const strokes = [
    { r: 12, value: v.comfort, color: COLOR.comfort },
    { r: 8, value: v.equanimity, color: COLOR.equanimity },
    { r: 4, value: v.clarity, color: COLOR.clarity },
  ];
  const W = 2.4;
  return (
    <svg width={size} height={size} className="-rotate-90">
      {strokes.map((s) => {
        const c = 2 * Math.PI * s.r;
        return (
          <g key={s.r}>
            <circle cx={cx} cy={cx} r={s.r} stroke={`${s.color}22`} strokeWidth={W} fill="none" />
            <circle
              cx={cx}
              cy={cx}
              r={s.r}
              stroke={s.color}
              strokeWidth={W}
              strokeLinecap="round"
              strokeDasharray={`${(c * s.value) / 100} ${c}`}
              fill="none"
            />
          </g>
        );
      })}
    </svg>
  );
}

/** J — 3 stacked horizontal mini bars. */
function CellJ(v: V) {
  const bars = toBars(v);
  return (
    <div className="flex flex-col gap-[3px] w-[28px]">
      {bars.map((b) => (
        <div
          key={b.label}
          className="h-[4px] rounded-full overflow-hidden"
          style={{ background: `${b.color}26` }}
        >
          <div
            style={{
              width: `${b.value}%`,
              height: "100%",
              background: b.color,
            }}
          />
        </div>
      ))}
    </div>
  );
}

/** K — gradient tile, hue based on average score. */
function CellK(v: V) {
  const avg = (v.comfort + v.equanimity + v.clarity) / 3;
  // blend comfort→equanimity→clarity proportional to values
  const total = v.comfort + v.equanimity + v.clarity;
  const a = (v.comfort / total) * 100;
  const b = ((v.comfort + v.equanimity) / total) * 100;
  const intensity = Math.max(0.25, avg / 100);
  return (
    <div
      className="w-[26px] h-[26px] rounded-[8px]"
      style={{
        background: `linear-gradient(135deg, ${COLOR.comfort} 0%, ${COLOR.comfort} ${a}%, ${COLOR.equanimity} ${b}%, ${COLOR.clarity} 100%)`,
        opacity: intensity,
        boxShadow: `0 3px 10px rgba(123,95,255,${intensity * 0.35})`,
      }}
    />
  );
}

/* ===================== helpers ===================== */

function toBars(v: V) {
  return [
    { label: "편안함", value: v.comfort, color: COLOR.comfort },
    { label: "평정심", value: v.equanimity, color: COLOR.equanimity },
    { label: "명료함", value: v.clarity, color: COLOR.clarity },
  ];
}
