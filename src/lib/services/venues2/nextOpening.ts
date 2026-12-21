import {Day} from "@/lib/model/day.ts";
import type {ScheduleDto} from "@/lib/services/venues2/dtos/scheduleDto.ts";
import type {ScheduleOverrideDto} from "@/lib/services/venues2/dtos/scheduleOverrideDto.ts";
import {offsetOf, toCalendarDate, weeksBetween} from "@/lib/utils/dates.ts";

export type Session = {start: Date; end: Date};
export type Opening = Session & {isNow: boolean};

function timeIn(calendarDate: string, hour: number, minute: number, timeZone: string): Date {
    const clock = `${calendarDate}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
    const rough = new Date(`${clock}${offsetOf(new Date(`${clock}Z`), timeZone)}`);
    return new Date(`${clock}${offsetOf(rough, timeZone)}`);
}

const noon = (calendarDate: string) => new Date(`${calendarDate}T12:00:00Z`);

function addDays(calendarDate: string, days: number): string {
    const date = noon(calendarDate);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

function occursOn(schedule: ScheduleDto, calendarDate: string, timeZone: string): boolean {
    if ((noon(calendarDate).getUTCDay() + 6) % 7 !== Day[schedule.day]) return false;
    const arg = schedule.intervalArgument;

    if (schedule.intervalType === "EveryXWeeks") {
        if (arg <= 1 || !schedule.commencing) return true;
        const first = toCalendarDate(new Date(schedule.commencing), timeZone);
        return calendarDate >= first && weeksBetween(first, calendarDate) % arg === 0;
    }

    const dayOfMonth = Number(calendarDate.slice(8, 10));
    const daysInMonth = new Date(Date.UTC(Number(calendarDate.slice(0, 4)), Number(calendarDate.slice(5, 7)), 0)).getUTCDate();
    return arg > 0
        ? Math.ceil(dayOfMonth / 7) === arg
        : Math.ceil((daysInMonth - dayOfMonth + 1) / 7) === -arg;
}

function sessionOn(schedule: ScheduleDto, date: string, timeZone: string): Session | null {
    if (!occursOn(schedule, date, timeZone)) return null;

    const start = timeIn(date, schedule.startHour, schedule.startMinute, timeZone);
    const end = schedule.endHour === null
        ? new Date(start.getTime() + 60 * 60 * 1000)
        : timeIn(
            schedule.endHour * 60 + (schedule.endMinute ?? 0) <= schedule.startHour * 60 + schedule.startMinute ? addDays(date, 1) : date,
            schedule.endHour, schedule.endMinute ?? 0, timeZone);
    return {start, end};
}

export const closuresOf = (overrides: ScheduleOverrideDto[]): Session[] =>
    overrides.filter(o => !o.open).map(o => ({start: new Date(o.start), end: new Date(o.end)}));

export const isClosed = (session: Session, closures: Session[]) =>
    closures.some(c => c.start <= session.start && session.start < c.end);

export function nextOpening(schedule: ScheduleDto, now: Date, closures: Session[] = []): Opening | null {
    const timeZone = schedule.timeZone ?? "UTC";
    const today = toCalendarDate(now, timeZone);

    for (let i = -1; i <= 60; i++) {
        const session = sessionOn(schedule, addDays(today, i), timeZone);
        if (!session || isClosed(session, closures)) continue;
        if (session.end > now) return {...session, isNow: session.start <= now};
    }
    return null;
}

export function upcomingSessions(schedule: ScheduleDto[], from: Date, days: number): Session[] {
    return schedule.flatMap(s => {
        const timeZone = s.timeZone ?? "UTC";
        const today = toCalendarDate(from, timeZone);
        return Array.from({length: days + 1}, (_, i) => sessionOn(s, addDays(today, i), timeZone))
            .filter((session): session is Session => session !== null && session.start >= from);
    }).sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function overrideOpening(override: ScheduleOverrideDto, now: Date): Opening {
    const start = new Date(override.start);
    const end = new Date(override.end);
    return {start, end, isNow: start <= now && now < end};
}

export function venueOpening(schedule: ScheduleDto[], overrides: ScheduleOverrideDto[], now: Date): Opening | null {
    const closures = closuresOf(overrides);
    return [
        ...schedule.map(s => nextOpening(s, now, closures)),
        ...overrides.filter(o => o.open).map(o => overrideOpening(o, now)),
    ]
        .filter((o): o is Opening => o !== null && o.end > now)
        .sort((a, b) => a.start.getTime() - b.start.getTime())[0] ?? null;
}
