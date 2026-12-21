import type {VenueDto, VenueRequestDto} from "@/lib/services/venues2/dtos/venueDto.ts";
import {Trans, useLingui} from "@lingui/react/macro";
import {type ReactNode, useEffect} from "react";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet
} from "@/components/ui/shadcn/field.tsx";
import {Globe, X} from "lucide-react";
import {Button} from "@/components/ui/shadcn/button.tsx";
import {Input} from "@/components/ui/shadcn/input.tsx";
import {Textarea} from "@/components/ui/shadcn/textarea.tsx";
import {Selector} from "@/components/venueForm/selector.tsx";
import {districts, features, games, scenes, tagDescriptions, worlds} from "@/lib/model/venueOptions.ts";
import {Switch} from "@/components/ui/shadcn/switch.tsx";
import {TagPicker} from "@/components/venueForm/tagPicker.tsx";
import {InputGroup, InputGroupAddon, InputGroupInput} from "@/components/ui/shadcn/input-group.tsx";
import {DiscordField} from "@/components/venueForm/discordField.tsx";
import {ScheduleBuilder} from "@/components/venueForm/scheduleBuilder.tsx";
import {BannerPicker} from "@/components/venueForm/bannerPicker.tsx";
import type {VenueDraft} from "@/components/venueForm/venueDraft.ts";
import {Badge} from "@/components/ui/shadcn/badge.tsx";
import {ManagersField} from "@/components/venueForm/managersField.tsx";
import {useVenueForm} from "@/components/venueForm/useVenueForm.ts";
import {VenuePermission} from "@/components/venueForm/venuePermissions.ts";

export const VenueForm = ({venue, initialManagers, permissions, submitLabel, onSubmit, onDraftChange}: {
    venue?: VenueDto,
    initialManagers?: string[],
    permissions: VenuePermission[],
    submitLabel: ReactNode,
    onSubmit: (venue: VenueRequestDto, banner: Blob | null) => Promise<void>,
    onDraftChange?: (draft: VenueDraft) => void,
}) => {
    const {t} = useLingui();
    const {draft, set, legacyTags, removeTag, saving, submit} = useVenueForm(venue, onSubmit, initialManagers);
    useEffect(() => onDraftChange?.(draft), [draft, onDraftChange]);
    const can = (permission: VenuePermission) => permissions.includes(permission);

    const locationTypes = {House: t`House`, Apartment: t`Apartment`, Room: t`Room`, Other: t({message: `Other`, comment: `Property type: a location that isn't a house, apartment or room`})};

    return <form className="flex flex-col gap-8" onSubmit={submit}>
        <FieldSet>
            <FieldLegend><Trans>The basics</Trans></FieldLegend>
            <FieldDescription>
                Your promotional pieces
            </FieldDescription>
            <FieldGroup>
                <BannerPicker current={venue?.banner ?? undefined} value={draft.banner} onChange={banner => set({banner})} />
              {/*<FieldSet disabled={!can(VenuePermission.EditBanner)}>*/}
              {/*  <BannerPicker current={venue?.banner ?? undefined} value={draft.banner} onChange={banner => set({banner})} />*/}
              {/*</FieldSet>*/}
                <Field>
                    <FieldLabel htmlFor="venue-name"><Trans>Venue name</Trans></FieldLabel>
                    <Input id="venue-name" required disabled={!can(VenuePermission.EditName)} value={draft.name} onChange={e => set({name: e.target.value})} placeholder={t`What's your venue called?`} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="venue-description"><Trans>Description</Trans></FieldLabel>
                    <Textarea id="venue-description" rows={5} disabled={!can(VenuePermission.EditDescription)} value={draft.description} onChange={e => set({description: e.target.value})} placeholder={t`Give guests something to read when they click your venue...`} />
                </Field>
            </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet disabled={!can(VenuePermission.EditLocation)}>
            <FieldLegend><Trans>Where to find you</Trans></FieldLegend>
            <FieldDescription>
                The main location of your venue
            </FieldDescription>
            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="venue-type"><Trans>Property type</Trans></FieldLabel>
                    <Selector id="venue-type" options={locationTypes} value={draft.locationType} onValueChange={type => set({locationType: type as VenueDraft["locationType"]})} />
                </Field>

                {draft.locationType !== "Other" && <>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Field>
                            <FieldLabel htmlFor="venue-dc"><Trans>Data center</Trans></FieldLabel>
                            <Selector id="venue-dc" required placeholder={t`Select`} options={Object.keys(worlds)} value={draft.dataCenter || null} onValueChange={dataCenter => set({dataCenter: dataCenter ?? "", world: ""})} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="venue-world"><Trans>World</Trans></FieldLabel>
                            <Selector id="venue-world" required disabled={!draft.dataCenter} placeholder={t`Select`} options={worlds[draft.dataCenter] ?? []} value={draft.world || null} onValueChange={world => set({world: world ?? ""})} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="venue-district"><Trans>Housing district</Trans></FieldLabel>
                            <Selector id="venue-district" required placeholder={t`Select`} options={districts} value={draft.district || null} onValueChange={district => set({district: district ?? ""})} />
                        </Field>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <Field>
                            <FieldLabel htmlFor="venue-ward"><Trans>Ward</Trans></FieldLabel>
                            <Input id="venue-ward" type="number" min={1} max={30} placeholder="1-30" required value={draft.ward || ""} onChange={e => set({ward: Number(e.target.value)})} />
                        </Field>
                        {draft.locationType !== "Apartment" && <Field>
                            <FieldLabel htmlFor="venue-plot"><Trans>Plot</Trans></FieldLabel>
                            <Input id="venue-plot" type="number" min={1} max={60} placeholder="1-60" required value={draft.plot || ""} onChange={e => set({plot: Number(e.target.value)})} />
                        </Field>}
                        {draft.locationType === "Apartment" && <Field>
                            <FieldLabel htmlFor="venue-apartment"><Trans>Apartment number</Trans></FieldLabel>
                            <Input id="venue-apartment" type="number" min={1} max={90} placeholder="1-90" required value={draft.apartment || ""} onChange={e => set({apartment: Number(e.target.value)})} />
                        </Field>}
                        {draft.locationType === "Room" && <Field>
                            <FieldLabel htmlFor="venue-room"><Trans>Room number</Trans></FieldLabel>
                            <Input id="venue-room" type="number" min={1} max={512} placeholder="1-512" required value={draft.room || ""} onChange={e => set({room: Number(e.target.value)})} />
                        </Field>}
                    </div>
                </>}

                {draft.locationType === "Other" && <Field>
                    <FieldLabel htmlFor="venue-override"><Trans>Location</Trans></FieldLabel>
                    <Input id="venue-override" required value={draft.override} onChange={e => set({override: e.target.value})} placeholder={t`Where can guests find you?`} />
                </Field>}

                {draft.locationType === "Apartment" && <Field orientation="horizontal">
                    <Switch id="venue-subdivision" disabled={!can(VenuePermission.EditLocation)} checked={draft.subdivision} onCheckedChange={subdivision => set({subdivision})} />
                    <FieldContent>
                        <FieldLabel htmlFor="venue-subdivision"><Trans>Subdivision</Trans></FieldLabel>
                        <FieldDescription><Trans>Is your apartment in the ward's subdivision?</Trans></FieldDescription>
                    </FieldContent>
                </Field>}
            </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
            <FieldLegend><Trans>The vibe</Trans></FieldLegend>
            <FieldDescription>
                All details about your venues environment and entertainments
            </FieldDescription>
            <FieldGroup>
                <Field orientation="horizontal">
                    <Switch id="venue-sfw" disabled={!can(VenuePermission.EditSfw)} checked={draft.sfw} onCheckedChange={sfw => set({sfw})} />
                    <FieldContent>
                        <FieldLabel htmlFor="venue-sfw"><Trans>SFW on entry</Trans></FieldLabel>
                        <FieldDescription><Trans>On means no nudity or erotic content out in the open</Trans></FieldDescription>
                    </FieldContent>
                </Field>
                <FieldSet disabled={!can(VenuePermission.EditTags)} className="gap-5">
                    <Field>
                        <FieldLabel><Trans>Scenes</Trans></FieldLabel>
                        <TagPicker options={scenes} max={2} placeholder={t`Search scenes...`} value={draft.tags} onChange={tags => set({tags})} />
                        <FieldDescription><Trans>Pick up to 2 that fit best</Trans></FieldDescription>
                    </Field>
                    <Field>
                        <FieldLabel><Trans>Features</Trans></FieldLabel>
                        <TagPicker options={features} descriptions={tagDescriptions} placeholder={t`Search features...`} value={draft.tags} onChange={tags => set({tags})} />
                        <FieldDescription><Trans>Tap everything your venue offers</Trans></FieldDescription>
                    </Field>
                    <Field>
                        <FieldLabel><Trans>Games</Trans></FieldLabel>
                        <TagPicker options={games} descriptions={tagDescriptions} placeholder={t`Search games...`} value={draft.tags} onChange={tags => set({tags})} />
                        <FieldDescription><Trans>Anything guests can join in on.</Trans></FieldDescription>
                    </Field>

                    {legacyTags.length > 0 && <Field>
                        <FieldLabel><Trans>Legacy tags</Trans></FieldLabel>
                        <div className="flex flex-wrap gap-2">
                            {legacyTags.map(tag => <Badge key={tag} variant="secondary" className="gap-1 pr-0.5">
                                {tag}
                                <Button type="button" variant="ghost" size="icon-xs" aria-label={t`Remove ${tag}`} onClick={() => removeTag(tag)}>
                                    <X />
                                </Button>
                            </Badge>)}
                        </div>
                        <FieldDescription><Trans>These tags aren't offered anymore, so you can only remove them.</Trans></FieldDescription>
                    </Field>}
                </FieldSet>
            </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet disabled={!can(VenuePermission.EditLinks)}>
            <FieldLegend><Trans>Your links</Trans></FieldLegend>
            <FieldDescription>
                Further information and socials for your venue
            </FieldDescription>
            <FieldGroup>
                <DiscordField value={draft.discord} onChange={discord => set({discord})} />
                <Field>
                    <FieldLabel htmlFor="venue-website"><Trans>Website</Trans></FieldLabel>
                    <InputGroup>
                        <InputGroupAddon><Globe className="size-4" /></InputGroupAddon>
                        <InputGroupInput id="venue-website" type="url" value={draft.website} onChange={e => set({website: e.target.value})} placeholder="https://..." />
                    </InputGroup>
                </Field>
            </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet disabled={!can(VenuePermission.EditSchedule)}>
            <FieldLegend><Trans>Opening hours</Trans></FieldLegend>
            <FieldDescription><Trans>Your schedule for staffed openings for your venue. </Trans></FieldDescription>
            <FieldGroup>
                <ScheduleBuilder slots={draft.slots} timeZone={draft.timeZone} unlimited={can(VenuePermission.UnlimitedSchedule)} onChange={set} />
            </FieldGroup>
        </FieldSet>

        {can(VenuePermission.ViewManagers) && <>
          <FieldSeparator />
          <FieldSet>
              <FieldLegend><Trans>Managers</Trans></FieldLegend>
              <FieldGroup>
                  <ManagersField venueId={venue?.id} editable={can(VenuePermission.EditManagers)} value={draft.managers} onChange={managers => set({managers})} />
              </FieldGroup>
          </FieldSet>
        </>}

      <FieldSeparator />

      <Button type="submit" disabled={saving} className="w-fit">{submitLabel}</Button>
    </form>;
};