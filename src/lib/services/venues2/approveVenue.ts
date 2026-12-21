import {request, useEnv} from "@/lib/utils";

export async function approveVenue(venueId: string, approved: boolean): Promise<void> {
    const response = await request(useEnv("FFXIV_VENUES_API_ROOT") + `/odata/Venues('${venueId}')`, {
        method: "PATCH",
        credentials: "include",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({approved}),
    });
    if (!response.ok) throw response;
}