import type {KeyboardEvent} from "react";
import {Card, CardDescription, CardHeader, CardTitle} from "@/components/ui/shadcn/card.tsx";
import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {venueOpening} from "@/lib/services/venues2/nextOpening.ts";
import {TimeText} from "@/components/dateString/timeText.tsx";
import {DateText} from "@/components/dateString/dateText.tsx";
import {OpenBadge} from "@/components/badges/openBadge.tsx";
import defaultBanner from "@/assets/default-banner.webp";
import {Trans} from "@lingui/react/macro";

export const VenueCardCompact = ({venue, onClick}: {venue: VenueDto, onClick: () => void}) => {
    const opening = venueOpening(venue.schedule, venue.scheduleOverrides ?? [], new Date());
    const closingTime = opening && <TimeText time={opening.end} />;

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onClick();
    };

    return <Card className="w-[350px] py-5 gap-5 cursor-pointer hover:bg-muted/50 transition-colors" aria-label={venue.name} tabIndex={0} onClick={onClick} onKeyDown={onKeyDown}>
        <img src={venue.banner ?? defaultBanner} alt={venue.name} className="aspect-2/1"/>
        <CardHeader>
            <div className="flex items-start justify-between gap-3">
                <CardTitle className="leading-tight line-clamp-1">{venue.name}</CardTitle>
                {opening?.isNow && <OpenBadge />}
            </div>
            <CardDescription className="min-h-4 flex">
                {opening?.isNow
                    ? <span className="flex items-center gap-1 font-bold"><Trans>Open until {closingTime}</Trans></span>
                    : opening && <span className="flex items-center gap-1">
                        <DateText date={opening.start} />
                        <TimeText time={opening.start} />
                        <span className="hidden md:inline">- <TimeText time={opening.end} /></span>
                    </span>}
            </CardDescription>
        </CardHeader>
    </Card>;
};
