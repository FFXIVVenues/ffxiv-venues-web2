import {Trans, useLingui} from "@lingui/react/macro";
import {VeniHeader} from "@/components/venueForm/veniHeader.tsx";
import {Navigate, useNavigate, useParams} from "react-router";
import {useEffect, useState} from "react";
import type {VenueDto, VenueRequestDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {getVenue} from "@/lib/services/venues2/getVenue.ts";
import {NotFoundPage} from "@/pages/notFoundPage/notFoundPage.tsx";
import {VenueForm} from "@/components/venueForm/venueForm.tsx";
import {DefaultPageLayout} from "@/pageLayouts/defaultPageLayout.tsx";
import {updateVenue} from "@/lib/services/venues2/updateVenue.ts";
import {toast} from "sonner";
import {toDraft, toVenue} from "@/components/venueForm/venueDraft.ts";
import {uploadBanner} from "@/lib/services/venues2/uploadBanner.ts";
import {LoginPrompt} from "@/components/venueForm/loginPrompt.tsx";
import {useUser} from "@/lib/services/user/hooks/useUser.ts";
import {ArrowLeft} from "lucide-react";
import {Button} from "@/components/ui/shadcn/button.tsx";
import {NoUser} from "@/lib/services/user/macros/getUser.ts";
import {useVenuePermissions, VenuePermission} from "@/components/venueForm/venuePermissions.ts";
import type {VenueDraft} from "@/components/venueForm/venueDraft.ts";
import {VenuePreviewButton} from "@/components/venueDrawer2/venuePreviewButton.tsx";


export const EditVenuePage = () => {
    const {t} = useLingui();
    const {venueId = ""} = useParams();
    const user = useUser();
    const navigate = useNavigate();
    const [venue, setVenue] = useState<VenueDto | "loading" | "missing">("loading");
    const loaded = venue != "loading" && venue != "missing" ? venue : null;
    const permissions = useVenuePermissions(loaded);
    const canChangeAnything = permissions?.some(permission => permission !== VenuePermission.ViewManagers);
    const [draft, setDraft] = useState<VenueDraft | null>(null);

    useEffect(() => {
        setVenue("loading");
        getVenue(venueId)
            .then(loaded => setVenue(loaded ?? "missing"))
            .catch(() => setVenue("missing"));
    }, [venueId]);

    if (venue === "missing")
        return <NotFoundPage />;

    const save = async (next: VenueRequestDto, banner: Blob | null) => {
        const original = toVenue(toDraft(venue as VenueDto));
        const changes = Object.fromEntries(Object.entries(next).filter(([key, value]) =>
            JSON.stringify(value) !== JSON.stringify(original[key as keyof VenueRequestDto])));
        if (Object.keys(changes).length) await updateVenue(venueId, changes);
        if (banner) await uploadBanner(venueId, banner);
        toast.success(t`Saved! Your changes are live.`);
    };

    return <DefaultPageLayout title={t`Edit venue`}>
        <DefaultPageLayout.Panel>
            <Button variant="ghost" className="cursor-pointer w-full justify-start items-center gap-2 py-4" onClick={() => navigate(`/venue/manage`)}>
                <ArrowLeft className="size-4"/>
                <span className="mt-0.5"><Trans>Back to my venues</Trans></span>
            </Button>
            {draft && <VenuePreviewButton draft={draft} banner={loaded?.banner} />}
        </DefaultPageLayout.Panel>
        <DefaultPageLayout.Page>
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
                <VeniHeader title={<Trans>Let's update your venue! <span aria-hidden="true">❤️</span></Trans>} subtitle={<Trans>Change anything you like and I'll save it for you</Trans>} />
                {user === null || venue === "loading" || !permissions
                    ? <p className="text-sm text-muted-foreground"><Trans>Fetching your venue...</Trans></p>
                    : user === NoUser
                    ? <LoginPrompt />
                    : !canChangeAnything
                    ? <Navigate to="/" />
                    : <VenueForm venue={venue} permissions={permissions} submitLabel={<Trans>Save changes</Trans>} onSubmit={save} onDraftChange={setDraft} />}
            </div>
        </DefaultPageLayout.Page>
    </DefaultPageLayout>;
};