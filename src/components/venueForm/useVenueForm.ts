import {type SubmitEventHandler, useState} from "react";
import {toast} from "sonner";
import type {VenueDto, VenueRequestDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {features, games, scenes} from "@/lib/model/venueOptions.ts";
import {toDraft, toVenue, type VenueDraft} from "@/components/venueForm/venueDraft.ts";
import {saveError} from "@/components/venueForm/saveError.ts";

const isOffered = (tag: string) => [scenes, features, games].some(options => tag in options);

export const useVenueForm = (venue: VenueDto | undefined, onSubmit: (venue: VenueRequestDto, banner: Blob | null) => Promise<void>, initialManagers?: string[]) => {
    const [draft, setDraft] = useState(() => initialManagers ? {...toDraft(venue), managers: initialManagers} : toDraft(venue));
    const set = (changes: Partial<VenueDraft>) => setDraft(draft => ({...draft, ...changes}));

    const legacyTags = draft.tags.filter(tag => !isOffered(tag));
    const removeTag = (tag: string) => set({tags: draft.tags.filter(other => other !== tag)});

    const [saving, setSaving] = useState(false);
    const [savedBanner, setSavedBanner] = useState<Blob | null>(null);
    const submit: SubmitEventHandler<HTMLFormElement> = async e => {
        e.preventDefault();
        setSaving(true);
        try {
            await onSubmit(toVenue(draft), draft.banner === savedBanner ? null : draft.banner);
            setSavedBanner(draft.banner);
        } catch (error) {
            toast.error(saveError(error));
        } finally {
            setSaving(false);
        }
    };

    return {draft, set, legacyTags, removeTag, saving, submit};
};
