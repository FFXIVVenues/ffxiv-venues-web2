import {useNavigate} from "react-router";
import React, {use, useCallback, useEffect, useRef, useState} from "react";
import {getUser} from "@/lib/services/user/macros/getUser.ts";
import {getAuthorization} from "@/lib/services/user/macros/getAuthorization.ts";
import type {Nullable} from "@/lib/utils/nullable.ts";
import type {VenueDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {getVenues} from "@/lib/services/venues2/getVenues.ts";
import {deleteVenue} from "@/lib/services/venues2/deleteVenue.ts";
import {Loader2Icon} from "lucide-react";
import {canEdit} from "@/lib/services/user/macros/canEdit.ts";
import {canEditManagers} from "@/lib/services/user/macros/canEditManagers.ts";
import {canDelete} from "@/lib/services/user/macros/canDelete.ts";
import {VenueManagementCard} from "@/components/venueCard/venueManagementCard.tsx";
import {approveVenue} from "@/lib/services/venues2/approveVenue.ts";
import {canApprove} from "@/lib/services/user/macros/canApprove.ts";
import {VenueDrawer} from "@/components/venueDrawer2/venueDrawer.tsx";

export const StaffVenuesPageContent = ({search, pendingOnly, managerId}: { search: string, pendingOnly: boolean, managerId: string }) => {
  const navigate = useNavigate();
  const user = use(getUser());
  const authorization = use(getAuthorization());
  const [venues, setVenues] = useState<Nullable<VenueDto[]>>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let filter = `((${authorization?.edit}) or (${authorization?.editManagers}) or (${authorization?.editApproval}) or (${authorization?.delete}))`;
    if (search) filter += `and (contains(tolower(Name), '${search}'))`
    if (pendingOnly) filter += ` and (approved eq false)`
    if (managerId) filter += ` and (managers/any(m: m eq '${managerId}'))`
    getVenues(filter).then(setVenues);
  }, [ search, pendingOnly, managerId, authorization.edit, authorization.editManagers, authorization.editApproval, authorization.delete ]);

  const onViewClickCallback = useCallback((venue: VenueDto) => {
    lastFocused.current = document.activeElement as HTMLElement;
    setViewingId(venue.id);
  }, []);
  const onEditClickCallback = useCallback((venue: VenueDto) => navigate(`/venue/${venue.id}/edit`), [navigate]);
  const onOpenClickCallback = useCallback((venue: VenueDto) => navigate(`/venue/${venue.id}/openings`), [navigate]);
  const onCloseClickCallback = useCallback((venue: VenueDto) => navigate(`/venue/${venue.id}/closures`), [navigate]);
  const onDeleteClickCallback = useCallback((venue: VenueDto) =>
      deleteVenue(venue.id).then(_ => setVenues(venues!.filter(v => v.id != venue.id))),
    []);
  const onApproveClickCallback = useCallback((venue: VenueDto) =>
          approveVenue(venue.id, !venue.approved).then(() => setVenues(vs => vs && vs.map(v => v.id == venue.id ? {...v, approved: !venue.approved} : v))),
      []);

  if (venues == null)
    return <><Loader2Icon className="size-4 animate-spin"/> Fetching your venues...</>

  if (venues.length == 0)
    return <>You don't have any venues right now.</>

  return <div className="py-8 px-12">
    <VenueDrawer venueId={viewingId} onClose={() => setViewingId(null)} onCloseComplete={() => lastFocused.current?.focus()} />
    <div className="flex flex-wrap gap-8 content-between align-middle justify-left">
      {venues.map((venue) => {
        const hasEdit = canEdit(venue, user, authorization);
        const hasEditManagers = canEditManagers(venue, user, authorization);
        const hasDelete = canDelete(venue, user, authorization);
        const hasApprove = canApprove(venue, user, authorization);

        return <VenueManagementCard key={venue.id} venue={venue}
                                    onViewClick={onViewClickCallback}
                                    onEditClick={hasEdit || hasEditManagers ? onEditClickCallback : null}
                                    onOpenClick={hasEdit ? onOpenClickCallback : null}
                                    onCloseClick={hasEdit ? onCloseClickCallback : null}
                                    onDeleteClick={hasDelete ? onDeleteClickCallback : null}
                                    onApproveClick={hasApprove ? onApproveClickCallback : null}/>
        })}
    </div>
  </div>
}