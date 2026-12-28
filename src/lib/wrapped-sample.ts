import { summarizeYear } from "@/lib/wrapped";

/** A made-up finished year for the public /wrapped page. Same numbers every time. */
export function sampleWrapped(year: number) {
  const monthMood = [2, 3, 4, 3, 2, 4, 3, 4, 4, 7, 4, 2];
  const days = [];
  for (let ms = Date.UTC(year, 0, 1), index = 0; ms <= Date.UTC(year, 11, 31); ms += 86_400_000, index++) {
    const date = new Date(ms);
    const weekday = date.getUTCDay();
    const wobble = (index * 37 + index * index * 11) % 10;
    const onARoll = index >= 270 && index < 293;
    const isOff = !onARoll && (index === 269 || index === 293 || wobble < (weekday % 6 === 0 ? 4 : 1));
    const base = Math.ceil((monthMood[date.getUTCMonth()] * (wobble + 2)) / 6);
    const day = date.toISOString().slice(0, 10);
    const count = day === `${year}-03-14` ? 41 : isOff ? 0 : base + (weekday === 2 ? 3 : 0);
    days.push({ day, count });
  }

  const project = { project: "g-track", projectFullName: "sam/g-track", projectId: "sample" };
  const events = (["commit", "commit", "pr_opened"] as const).map((type) => ({ type, ...project }));
  return summarizeYear({ year, days, events, now: new Date(Date.UTC(year + 1, 0, 1)) });
}
