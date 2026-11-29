import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import type {Nullable} from "@/lib/utils/nullable.ts";
import type {Authorization} from "@/lib/services/user/dtos/authorization.ts";
import {useAuthorization} from "@/lib/services/user/hooks/useAuthorization.ts";
import {useCanEdit} from "@/lib/services/user/hooks/useCanEdit.ts";
import {useCanEditManagers} from "@/lib/services/user/hooks/useCanEditManagers.ts";
import {useUser} from "@/lib/services/user/hooks/useUser.ts";

export enum VenuePermission {
    EditName,
    EditDescription,
    EditLocation,
    EditSfw,
    EditTags,
    EditLinks,
    EditSchedule,
    UnlimitedSchedule,
    EditBanner,
    ViewManagers,
    EditManagers,
}

export const venueDetailPermissions = [
    VenuePermission.EditName,
    VenuePermission.EditDescription,
    VenuePermission.EditLocation,
    VenuePermission.EditSfw,
    VenuePermission.EditTags,
    VenuePermission.EditLinks,
    VenuePermission.EditSchedule,
    VenuePermission.EditBanner,
];

const scheduleLimitPermissions = (authorization: Authorization) =>
    authorization.unlimitedSchedules ? [VenuePermission.UnlimitedSchedule] : [];

const canSetManagers = (authorization: Authorization) =>
    !!authorization.editManagers && authorization.editManagers !== "false";

export const useNewVenuePermissions = (): VenuePermission[] => {
    const authorization = useAuthorization();
    return [
        ...venueDetailPermissions,
        VenuePermission.ViewManagers,
        ...(authorization ? scheduleLimitPermissions(authorization) : []),
        ...(authorization && canSetManagers(authorization) ? [VenuePermission.EditManagers] : []),
    ];
};

export const useVenuePermissions = (venue: Nullable<VenueDto>): Nullable<VenuePermission[]> => {
    const user = useUser();
    const authorization = useAuthorization();
    const canEdit = useCanEdit(venue as VenueDto);
    const canEditManagers = useCanEditManagers(venue);

    if (canEdit == null || canEditManagers == null || authorization == null)
        return null;

    const isManager = !!user && !!venue?.managers.includes(user.userId);

    return [
        ...(canEdit ? venueDetailPermissions : []),
        ...scheduleLimitPermissions(authorization),
        ...(canEditManagers || isManager ? [VenuePermission.ViewManagers] : []),
        ...(canEditManagers ? [VenuePermission.EditManagers] : []),
    ];
};
