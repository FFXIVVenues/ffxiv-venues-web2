import {useEffect, useRef, useState} from "react";
import {Location} from "@/lib/model/location.ts";
import type {LocationDto as V1LocationDto} from "@/lib/services/venues/dtos/locationDto.ts";
import type {LocationDto} from "@/lib/services/venues2/dtos/locationDto.ts";
import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {getVenue} from "@/lib/services/venues2/getVenue.ts";
import {venueOpening} from "@/lib/services/venues2/nextOpening.ts";
import {LocationText} from "@/components/locationText/locationText.tsx";
import {Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle} from "@/components/ui/shadcn/drawer.tsx";
import {XIcon} from "lucide-react";
import {VenueToolbar} from "@/components/venueDrawer2/venueToolbar.tsx";
import {VenueDescription} from "@/components/venueDrawer/venueDescription.tsx";
import {VenueNsfwText} from "@/components/venueDrawer/venueNsfwText.tsx";
import {VenueDiscordButton} from "@/components/venueDrawer/venueDiscordButton.tsx";
import {VenueWebsiteButton} from "@/components/venueDrawer/venueWebsiteButton.tsx";
import {VenueTags} from "@/components/venueDrawer/venueTags.tsx";
import {VenueSchedule} from "@/components/venueDrawer2/venueSchedule.tsx";
import defaultBanner from "@/assets/default-banner.webp";
import {settingsService} from "@/lib/services/settings/settingsService";
import {cva} from "class-variance-authority";
import {OpenBadge} from "@/components/badges/openBadge.tsx";
import {Trans, useLingui} from "@lingui/react/macro";

export const toLocation = (location: LocationDto | null) => location && new Location(location as unknown as V1LocationDto);

const bannerStyle = cva("w-full max-w-full drag-none", {
    variants: {side: {left: "rounded-tr-xl", right: "rounded-tl-xl"}},
    defaultVariants: {side: "right"},
});

const exitButtonStyle = cva("absolute top-3 bg-background/25 p-1 rounded hover:bg-background/75 cursor-pointer", {
    variants: {side: {left: "left-4", right: "right-4"}},
    defaultVariants: {side: "right"},
});

export const VenueDrawer = ({venueId, onClose, onCloseComplete}: {venueId: string | null, onClose: () => void, onCloseComplete: () => void}) => {
    const [venue, setVenue] = useState<VenueDto | "loading" | "missing">("loading");

    useEffect(() => {
        if (!venueId) return;
        let stale = false;
        setVenue("loading");
        getVenue(venueId)
            .then(loaded => !stale && setVenue(loaded ?? "missing"))
            .catch(() => !stale && setVenue("missing"));
        return () => { stale = true; };
    }, [venueId]);

    if (typeof venue !== "object") return null;

    return <VenueDrawerView venue={venue} open={!!venueId} onClose={onClose} onCloseComplete={onCloseComplete} />;
};

export const VenueDrawerView = ({venue, open, preview, onClose, onCloseComplete}: {
    venue: VenueDto,
    open: boolean,
    preview?: boolean,
    onClose: () => void,
    onCloseComplete: () => void,
}) => {
    const {t} = useLingui();
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const side = settingsService.getSetting("drawerSide");
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const utcOffset = <UtcOffset />;
    const now = new Date();
    const opening = venueOpening(venue.schedule, venue.scheduleOverrides ?? [], now);
    const location = toLocation(venue.location);

    return <Drawer open={open} onClose={onClose} direction={side} modal={true}>
        <DrawerContent
            className="max-w-150"
            ref={setContainer}
            onOpenAutoFocus={e => { e.preventDefault(); closeRef.current?.focus(); }}
            onCloseAutoFocus={e => { e.preventDefault(); onCloseComplete(); }}>
            <DrawerHeader className="p-0">
                <DrawerClose ref={closeRef} className={exitButtonStyle({side})} aria-label={t`Close`}>
                    <XIcon />
                </DrawerClose>
                <img className={bannerStyle({side})} src={venue.banner ?? defaultBanner} alt={venue.name} />
                {!preview && <VenueToolbar venue={{id: venue.id, location}} container={container} />}
                <div className="flex items-center justify-between gap-3 mt-4 mb-0 mx-8">
                    <DrawerTitle className="text-2xl select-text!">{venue.name}</DrawerTitle>
                    {opening?.isNow && <OpenBadge/>}
                </div>
                {location &&
                    <address>
                        <DrawerDescription>
                            <LocationText location={location} className="text-muted-foreground text-md mx-8 mb-2 select-text!" />
                        </DrawerDescription>
                    </address>}
            </DrawerHeader>
            <div tabIndex={0} className="mx-8 no-scrollbar overflow-y-auto">
                <VenueDescription description={venue.description} />
                {venue.tags.length > 0 && <VenueTags tags={venue.tags} className="my-8" />}
                <VenueSchedule venue={venue} opening={opening} now={now} />
                <small className="text-muted-foreground italic ml-2 mt-4 inline-block">
                    <Trans>All times are in <em>your</em> timezone: {utcOffset} {timeZone}</Trans>
                </small>
                <VenueNsfwText className="mt-8" hasCourts={venue.tags.includes("Courtesans")} openlyNsfw={!venue.sfw} />
            </div>
            <DrawerFooter>
                <div className="flex justify-content-end gap-4 m-4">
                    <VenueWebsiteButton website={venue.website} />
                    <VenueDiscordButton discordLink={venue.discord} />
                </div>
            </DrawerFooter>
        </DrawerContent>
    </Drawer>;
};

const UtcOffset = () => {
    const offsetMinutes = -new Date().getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const hours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, "0");
    const minutes = String(Math.abs(offsetMinutes) % 60).padStart(2, "0");
    return <span>UTC{sign}{hours}:{minutes}</span>;
};
