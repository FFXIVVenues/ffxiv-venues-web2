import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {nextOpening, type Opening, overrideOpening} from "@/lib/services/venues2/nextOpening.ts";
import {IntervalType} from "@/lib/model/intervalType.ts";
import {TimeText} from "@/components/dateString/timeText.tsx";
import {DateText} from "@/components/dateString/dateText.tsx";
import {Table, TableBody, TableCell, TableRow} from "@/components/ui/shadcn/table.tsx";
import {RecurringDayText} from "@/components/dateString/recurringDayText.tsx";
import {Pulse} from "@/components/ui/pulse.tsx";
import {Trans} from "@lingui/react/macro";

export const VenueSchedule = ({venue, opening, now}: {venue: VenueDto, opening: Opening | null, now: Date}) => {
    const closingTime = opening && <TimeText time={opening.end} />;
    const openDate = opening && <DateText date={opening.start} />;
    const openTime = opening && <TimeText time={opening.start} />;
    const overrides = (venue.scheduleOverrides ?? [])
        .map(o => ({open: o.open, ...overrideOpening(o, now)}))
        .filter(o => o.end > now);

    return <div className="font-bold">
        {opening?.isNow === true &&
            <div className="rounded-md mb-6 border px-3 py-2 text-accent font-extrabold flex items-center">
                <Pulse className="mr-3" color="bg-accent"/>
                <span><Trans>Open now until {closingTime}</Trans></span>
            </div>}

        {opening?.isNow === false &&
            <div className="rounded-md mb-6 border px-3 py-2">
                <Trans>Next open {openDate} {openTime}</Trans>
            </div>}

        {venue.schedule.length > 0 && <>
            <h2 className="uppercase font-bold mb-4"><Trans>Schedule</Trans></h2>
            <Table>
                <TableBody>
                    {venue.schedule.map((schedule, i) => {
                        const next = nextOpening(schedule, now);
                        return next &&
                            <TableRow key={i} className={next.isNow ? "text-accent font-extrabold" : undefined}>
                                <TableCell className="w-full">
                                    <span className="flex items-center">
                                        {next.isNow && <Pulse className="mr-3" color="bg-accent"/>}
                                        <RecurringDayText date={next.start} interval={{intervalType: IntervalType[schedule.intervalType], intervalArgument: schedule.intervalArgument}}/>
                                    </span>
                                </TableCell>
                                <TableCell className="text-right w-min"><TimeText time={next.start}/></TableCell>
                                <TableCell className="w-min">-</TableCell>
                                <TableCell className="text-right w-min"><TimeText time={next.end}/></TableCell>
                            </TableRow>;
                    })}
                </TableBody>
            </Table>
        </>}

        {overrides.length > 0 &&
            <div className="mt-6">
                <h2 className="uppercase font-bold mb-4">{venue.schedule.length > 0 ? <Trans>Schedule amendments</Trans> : <Trans>Schedule</Trans>}</h2>
                <Table>
                    <TableBody>
                        {overrides.map((o, i) =>
                            <TableRow key={i} className={o.isNow ? "text-accent font-extrabold" : undefined}>
                                <TableCell className="w-full">
                                    <span className="flex items-center">
                                        {o.isNow && <Pulse className="mr-3" color="bg-accent"/>}
                                        {o.open ? <Trans>Open</Trans> : <Trans>Closed</Trans>}
                                    </span>
                                </TableCell>
                                <TableCell className="text-right w-fit"><DateText date={o.start}/></TableCell>
                                <TableCell className="text-right"><TimeText time={o.start}/></TableCell>
                                <TableCell className="w-4">-</TableCell>
                                <TableCell><TimeText time={o.end}/></TableCell>
                            </TableRow>)}
                    </TableBody>
                </Table>
            </div>}
    </div>;
};
