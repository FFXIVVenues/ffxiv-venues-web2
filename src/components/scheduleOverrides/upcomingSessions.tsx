import {useMemo} from "react";
import {Trans, useLingui} from "@lingui/react/macro";
import type {ScheduleDto} from "@/lib/services/venues2/dtos/scheduleDto.ts";
import type {ScheduleOverrideDto} from "@/lib/services/venues2/dtos/scheduleOverrideDto.ts";
import {closuresOf, isClosed, upcomingSessions} from "@/lib/services/venues2/nextOpening.ts";
import {Button} from "@/components/ui/shadcn/button.tsx";
import {Table, TableBody, TableCell, TableRow} from "@/components/ui/shadcn/table.tsx";
import {dtf} from "@/lib/utils/dateFormat.ts";
import {TimeText} from "@/components/dateString/timeText.tsx";

type UpcomingSessionsProps = {
    schedule: ScheduleDto[];
    overrides: ScheduleOverrideDto[];
    saving: boolean;
    onClose: (closure: ScheduleOverrideDto) => void;
}

export function UpcomingSessions({schedule, overrides, saving, onClose}: UpcomingSessionsProps) {
    const {i18n} = useLingui();
    const sessions = useMemo(() => upcomingSessions(schedule, new Date(), 28), [schedule]);
    const closures = closuresOf(overrides);

    return <>
        <h2 className="uppercase font-bold mt-12 mb-4"><Trans>Your regular sessions</Trans></h2>
        {sessions.length === 0
            ? <p className="text-muted-foreground"><Trans>No regular sessions in the next four weeks.</Trans></p>
            : <Table>
                <TableBody>
                    {sessions.map((s, i) => {
                        const closed = isClosed(s, closures);
                        return <TableRow key={i} className={closed ? "text-muted-foreground" : undefined}>
                            <TableCell className="w-full">{dtf(i18n.locale, "dateFar").format(s.start)}</TableCell>
                            <TableCell className="text-right"><TimeText time={s.start}/></TableCell>
                            <TableCell className="w-4">-</TableCell>
                            <TableCell><TimeText time={s.end}/></TableCell>
                            <TableCell className="text-right">
                                {closed
                                    ? <span className="px-3"><Trans>Closed</Trans></span>
                                    : <Button variant="outline" size="sm" className="cursor-pointer" disabled={saving}
                                              onClick={() => onClose({open: false, start: s.start.toISOString(), end: s.end.toISOString()})}>
                                        <Trans>Close this</Trans>
                                    </Button>}
                            </TableCell>
                        </TableRow>;
                    })}
                </TableBody>
            </Table>}
    </>;
}
