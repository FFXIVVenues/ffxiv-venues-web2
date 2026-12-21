import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/shadcn/card.tsx";
import {Badge} from "@/components/ui/shadcn/badge.tsx";
import {Button} from "@/components/ui/shadcn/button.tsx";
import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {venueOpening} from "@/lib/services/venues2/nextOpening.ts";
import {toLocation} from "@/components/venueDrawer2/venueDrawer.tsx";
import {TimeText} from "@/components/dateString/timeText.tsx";
import {DateText} from "@/components/dateString/dateText.tsx";
import {LocationText} from "@/components/locationText/locationText.tsx";
import {OpenBadge} from "@/components/badges/openBadge.tsx";
import defaultBanner from "@/assets/default-banner.webp";
import {Trans} from "@lingui/react/macro";

export const VenueCardFull = ({venue, onClick}: {venue: VenueDto, onClick: () => void}) => {
    const opening = venueOpening(venue.schedule, venue.scheduleOverrides ?? [], new Date());
    const closingTime = opening && <TimeText time={opening.end} />;
    const location = toLocation(venue.location);

    return <Card className="w-[375px] p-0 flex flex-col">
        <img src={venue.banner ?? defaultBanner} alt={venue.name} className="aspect-2/1"/>
        <CardHeader>
            <div className="flex items-start justify-between gap-3">
                <CardTitle className="leading-tight line-clamp-1">{venue.name}</CardTitle>
                {opening?.isNow && <OpenBadge />}
            </div>
            <CardDescription>
                <div className="min-h-6 flex">
                    {opening?.isNow
                        ? <span className="flex items-center gap-1 text-muted-foreground"><Trans>Open until {closingTime}</Trans></span>
                        : opening && <span className="flex items-center gap-1">
                            <DateText date={opening.start} />
                            <TimeText time={opening.start} />
                            <span className="hidden md:inline">- <TimeText time={opening.end} /></span>
                        </span>}
                </div>
                {location && <LocationText className="line-clamp-1" location={location} />}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center gap-2 pt-0.5 min-h-[22px] overflow-hidden" style={{maskImage: "linear-gradient(to right, black 70%, transparent 100%)"}}>
                {venue.tags.map(tag =>
                    <Badge key={tag} variant="outline" className="bg-muted text-muted-foreground border-muted rounded-sm shrink-0">{tag}</Badge>)}
            </div>
        </CardContent>
        <CardFooter className="pb-6 border-t">
            <Button className="w-full cursor-pointer" onClick={onClick}><Trans>View Venue</Trans></Button>
        </CardFooter>
    </Card>;
};
