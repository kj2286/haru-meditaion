/**
 * Session records for the HARU app.
 *
 * Two kinds of records are unified here:
 *   - "meditation": user followed a guided meditation
 *   - "solo":       user ran a standalone brain-wave session via the LINK band
 *
 * Seed data is the hardcoded history that was previously inline in
 * `/my/records`. User-saved solo sessions are persisted in localStorage and
 * merged on top of the seed at read time.
 */

export type RecordType = "meditation" | "solo";
export type MoodType = "rising" | "steady" | "resting";

export type SessionRecord = {
  id: string;
  type: RecordType;
  /** ISO date (YYYY-MM-DD or full ISO) */
  date: string;
  /** Human-friendly relative label used in the UI */
  day: string;
  title: string;
  teacher?: string;
  /**
   * Only for meditation records: points at the meditation content that was
   * played. Used to re-launch the session from the day-detail tile.
   */
  meditationId?: string;
  /** e.g. "15분" */
  duration: string;
  /** Session start time in "HH:MM" 24h format */
  startTime?: string;
  overall: number;
  comfort: number;
  equanimity: number;
  clarity: number;
  mood: MoodType;
  note?: string;
};

const STORAGE_KEY = "haru_brain_records_v1";

export const SEED_RECORDS: SessionRecord[] = [
  {
    id: "r-1",
    type: "meditation",
    date: "2026-04-18",
    day: "오늘",
    title: "봄바람 호흡",
    teacher: "이정은",
    meditationId: "s1",
    duration: "15분",
    startTime: "07:12",
    overall: 82,
    comfort: 84,
    equanimity: 81,
    clarity: 80,
    mood: "rising",
  },
  {
    id: "r-2",
    type: "meditation",
    date: "2026-04-17",
    day: "어제",
    title: "불안과 멀어지는 법",
    teacher: "김주환",
    meditationId: "s2",
    duration: "10분",
    startTime: "22:08",
    overall: 74,
    comfort: 76,
    equanimity: 72,
    clarity: 73,
    mood: "steady",
  },
  {
    id: "r-3",
    type: "solo",
    date: "2026-04-16",
    day: "2일 전",
    title: "자기 전 셀프 세션",
    duration: "15분",
    startTime: "23:14",
    overall: 78,
    comfort: 80,
    equanimity: 82,
    clarity: 72,
    mood: "resting",
    note: "잠들기 전 마음 정리",
  },
  {
    id: "r-4",
    type: "meditation",
    date: "2026-04-15",
    day: "3일 전",
    title: "잠들기 전 호흡 명상",
    teacher: "장진영",
    meditationId: "p1",
    duration: "12분",
    startTime: "23:30",
    overall: 88,
    comfort: 90,
    equanimity: 89,
    clarity: 85,
    mood: "resting",
  },
  {
    id: "r-5",
    type: "meditation",
    date: "2026-04-12",
    day: "지난주",
    title: "집중이 필요한 순간",
    teacher: "이정은",
    meditationId: "n1",
    duration: "8분",
    startTime: "08:45",
    overall: 71,
    comfort: 68,
    equanimity: 72,
    clarity: 74,
    mood: "rising",
  },
  {
    id: "r-6",
    type: "solo",
    date: "2026-04-05",
    day: "2주 전",
    title: "산책 후 정리",
    duration: "17분",
    startTime: "16:52",
    overall: 69,
    comfort: 72,
    equanimity: 70,
    clarity: 66,
    mood: "steady",
  },
  // ── Companion records to create combined (뇌파+명상) days ──
  {
    id: "r-1b",
    type: "solo",
    date: "2026-04-18",
    day: "오늘",
    title: "아침 뇌파 측정",
    duration: "19분",
    startTime: "07:28",
    overall: 84,
    comfort: 86,
    equanimity: 83,
    clarity: 82,
    mood: "rising",
  },
  {
    id: "r-2b",
    type: "solo",
    date: "2026-04-17",
    day: "어제",
    title: "저녁 셀프 세션",
    duration: "16분",
    startTime: "22:22",
    overall: 76,
    comfort: 78,
    equanimity: 74,
    clarity: 75,
    mood: "steady",
  },
  {
    id: "r-3b",
    type: "meditation",
    date: "2026-04-16",
    day: "2일 전",
    title: "잠들기 전 호흡",
    teacher: "이정은",
    meditationId: "s1",
    duration: "10분",
    startTime: "23:05",
    overall: 75,
    comfort: 77,
    equanimity: 73,
    clarity: 74,
    mood: "resting",
  },
  {
    id: "r-4b",
    type: "solo",
    date: "2026-04-15",
    day: "3일 전",
    title: "취침 전 뇌파",
    duration: "17분",
    startTime: "23:44",
    overall: 89,
    comfort: 91,
    equanimity: 88,
    clarity: 87,
    mood: "resting",
  },
  {
    id: "r-5b",
    type: "solo",
    date: "2026-04-12",
    day: "지난주",
    title: "출근 전 측정",
    duration: "18분",
    startTime: "08:52",
    overall: 73,
    comfort: 70,
    equanimity: 74,
    clarity: 76,
    mood: "rising",
  },
  // ── Meditation-only days (명상만) ──
  {
    id: "r-7",
    type: "meditation",
    date: "2026-04-14",
    day: "4일 전",
    title: "집중이 필요한 순간",
    teacher: "장진영",
    meditationId: "p1",
    duration: "8분",
    startTime: "21:30",
    overall: 68,
    comfort: 65,
    equanimity: 69,
    clarity: 71,
    mood: "rising",
  },
  {
    id: "r-8",
    type: "meditation",
    date: "2026-04-10",
    day: "지난주",
    title: "봄바람 호흡",
    teacher: "이정은",
    meditationId: "n1",
    duration: "10분",
    startTime: "08:00",
    overall: 72,
    comfort: 70,
    equanimity: 73,
    clarity: 74,
    mood: "steady",
  },
];

function loadUserRecords(): SessionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SessionRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUserRecords(records: SessionRecord[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    /* quota / private mode — fail silently */
  }
}

export function getAllRecords(): SessionRecord[] {
  const user = loadUserRecords();
  const all = [...user, ...SEED_RECORDS];
  // newest first
  return all.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function saveRecord(r: Omit<SessionRecord, "id" | "day">): SessionRecord {
  const now = new Date("2026-04-18T04:20:00");
  const recordDate = r.date || now.toISOString().slice(0, 10);
  const diffDays = Math.max(
    0,
    Math.floor(
      (now.getTime() - new Date(recordDate).getTime()) / 86400000,
    ),
  );
  const day =
    diffDays === 0
      ? "오늘"
      : diffDays === 1
        ? "어제"
        : diffDays <= 6
          ? `${diffDays}일 전`
          : diffDays <= 13
            ? "지난주"
            : `${Math.floor(diffDays / 7)}주 전`;

  const full: SessionRecord = {
    ...r,
    id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    date: recordDate,
    day,
  };
  const existing = loadUserRecords();
  writeUserRecords([full, ...existing]);
  return full;
}

export function moodFromMetrics(
  comfort: number,
  equanimity: number,
  clarity: number,
): MoodType {
  const avg = (comfort + equanimity + clarity) / 3;
  const variability = Math.max(
    Math.abs(comfort - avg),
    Math.abs(equanimity - avg),
    Math.abs(clarity - avg),
  );
  if (avg >= 78 && variability < 8) return "resting";
  if (clarity >= comfort && clarity >= equanimity) return "rising";
  return "steady";
}
