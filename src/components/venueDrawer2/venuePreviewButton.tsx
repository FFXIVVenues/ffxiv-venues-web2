import {type ReactNode, useEffect, useRef, useState} from "react";
import {toVenue, type VenueDraft} from "@/components/venueForm/venueDraft.ts";
import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {VenueDrawerView} from "@/components/venueDrawer2/venueDrawer.tsx";
import {VenueCardCompact} from "@/components/venueCard2/venueCardCompact.tsx";
import {VenueCardFull} from "@/components/venueCard2/venueCardFull.tsx";
import {Button} from "@/components/ui/shadcn/button.tsx";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/shadcn/dialog.tsx";
import {EyeIcon, IdCardIcon, RectangleHorizontalIcon} from "lucide-react";
import {Trans} from "@lingui/react/macro";

type Preview = "drawer" | "full" | "compact" | null;

export const VenuePreviewButton = ({draft, banner = null}: {draft: VenueDraft, banner?: string | null}) => {
    const [preview, setPreview] = useState<Preview>(null);
    const [bannerUrl, setBannerUrl] = useState<string | null>(null);
    const lastButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!draft.banner) return setBannerUrl(null);
        const url = URL.createObjectURL(draft.banner);
        setBannerUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [draft.banner]);

    const draftVenue = toVenue({...draft, slots: draft.slots.filter(slot => slot.open && slot.close)});
    const located = draft.locationType === "Other" ? !!draftVenue.location?.override : !!draft.world;
    const venue: VenueDto = {...draftVenue, id: "preview", banner: bannerUrl ?? banner, approved: false, location: located ? draftVenue.location : null};

    const openDrawer = () => setPreview("drawer");
    const close = () => setPreview(null);

    const button = (target: Preview, icon: ReactNode, label: ReactNode) =>
        <Button variant="ghost" className="cursor-pointer w-full justify-start items-center gap-2 py-4"
                onClick={e => { lastButton.current = e.currentTarget; setPreview(target); }}>
            {icon}
            <span className="mt-0.5">{label}</span>
        </Button>;

    return <>
        {button("drawer", <EyeIcon className="size-4"/>, <Trans>Preview venue</Trans>)}
        {button("full", <IdCardIcon className="size-4"/>, <Trans>Preview full card</Trans>)}
        {button("compact", <RectangleHorizontalIcon className="size-4"/>, <Trans>Preview compact card</Trans>)}
        <Dialog open={preview === "full" || preview === "compact"} onOpenChange={open => !open && preview !== "drawer" && close()}>
            <DialogContent className="sm:max-w-fit" finalFocus={lastButton}>
                <DialogHeader>
                    <DialogTitle>{preview === "compact" ? <Trans>Compact card preview</Trans> : <Trans>Full card preview</Trans>}</DialogTitle>
                    <DialogDescription><Trans>This is how your venue will look. Click the card to open it.</Trans></DialogDescription>
                </DialogHeader>
                {preview === "compact"
                    ? <VenueCardCompact venue={venue} onClick={openDrawer} />
                    : <VenueCardFull venue={venue} onClick={openDrawer} />}
            </DialogContent>
        </Dialog>
        <VenueDrawerView venue={venue} open={preview === "drawer"} preview onClose={close} onCloseComplete={() => lastButton.current?.focus()} />
    </>;
};
