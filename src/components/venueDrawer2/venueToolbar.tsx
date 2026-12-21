import {type RefObject, useState} from "react";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/shadcn/tooltip.tsx";
import {Button, buttonVariants} from "@/components/ui/shadcn/button.tsx";
import {CheckIcon, CopyIcon, CopySlashIcon, EyeOffIcon, FlagIcon, HeartIcon, Menu, Pencil} from "lucide-react";
import {cn} from "@/lib/utils";
import {ButtonGroup} from "@/components/ui/shadcn/button-group.tsx";
import {FlagDialog} from "@/components/flagDialog/flagDialog.tsx";
import {NotesDialog} from "@/components/notesDialog/notesDialog.tsx";
import {HideDialog} from "@/components/hideDialog/hideDialog.tsx";
import type {Venue} from "@/lib/model/venue.ts";
import type {Location} from "@/lib/model/location.ts";
import Rating from "@/components/ui/shadcn/rating.tsx";
import {toast} from "sonner";
import {isFavorite} from "@/lib/services/favorites/isFavorite.ts";
import {useVisited} from "@/lib/services/useVisited.ts";
import {useRating} from "@/lib/services/useRating.ts";
import {useNote} from "@/lib/services/notes/useNote.ts";
import {useHide} from "@/lib/services/hideVenue/useHide.ts";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSeparator, DropdownMenuTrigger} from "@/components/ui/shadcn/dropdown-menu.tsx";
import {Trans, useLingui} from "@lingui/react/macro";

type ToolbarActions = {
    favourited: boolean;
    visited: boolean;
    rating: number;
    hidden: boolean;
    note: string;
    location: Location | null;
    container: HTMLDivElement | null;
    onCopyLocation: () => void;
    onCopyLifestream: () => void;
    onSetFavourited: (value: boolean) => void;
    onSetVisited: (value: boolean) => void;
    onSetRating: (value: number) => void;
    onToggleHidden: () => void;
    onOpenNotes: () => void;
    onOpenFlag: () => void;
}

export const VenueToolbar = ({venue, container}: {venue: {id: string, location: Location | null}, container: HTMLDivElement | null}) => {
    const {t} = useLingui();
    const [favourited, setFavourited] = isFavorite(venue.id);
    const [visited, setVisited] = useVisited(venue.id);
    const [rating, setRating] = useRating(venue.id);
    const [hidden, toggleHidden] = useHide(venue.id);
    const [note] = useNote(venue.id);
    const [flagDialogOpen, setFlagDialogOpen] = useState(false);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [hideConfirmOpen, setHideConfirmOpen] = useState(false);
    const containerRef: RefObject<HTMLDivElement | null> = {current: container};

    const copy = (text: string, message: string) => navigator.clipboard.writeText(text).then(() => toast(message));

    const confirmHide = () => {
        toggleHidden();
        toast(t`Venue hidden`, {action: {label: t`Undo`, onClick: toggleHidden}});
        setHideConfirmOpen(false);
    };

    const actions: ToolbarActions = {
        favourited, visited, rating, hidden, note, container,
        location: venue.location,
        onCopyLocation: () => copy(venue.location!.toString(), t`Location copied to clipboard`),
        onCopyLifestream: () => copy("/li " + venue.location!.toString(), t`Lifestream command copied to clipboard`),
        onSetFavourited: setFavourited,
        onSetVisited: setVisited,
        onSetRating: setRating,
        onToggleHidden: () => hidden ? toggleHidden() : setHideConfirmOpen(true),
        onOpenNotes: () => setNotesDialogOpen(true),
        onOpenFlag: () => setFlagDialogOpen(true),
    };

    return <div className="bg-muted/50 text-muted-foreground border-t border-b border-muted py-1.5 px-2 sm:px-8 -mt-0.5 flex items-center justify-between">
        <VenueToolbarMobile {...actions} />
        <VenueToolbarDesktop {...actions} />
        <FlagDialog venue={venue as Venue} open={flagDialogOpen} onOpenChange={setFlagDialogOpen} dialogContainer={containerRef} />
        <NotesDialog venueId={venue.id} open={notesDialogOpen} onOpenChange={setNotesDialogOpen} dialogContainer={containerRef} />
        <HideDialog open={hideConfirmOpen} onOpenChange={setHideConfirmOpen} onConfirm={confirmHide} dialogContainer={containerRef} />
    </div>;
};

const VenueToolbarMobile = ({favourited, visited, rating, hidden, note, location, container, onCopyLocation, onSetFavourited, onSetVisited, onSetRating, onToggleHidden, onOpenNotes, onOpenFlag}: ToolbarActions) => {
    const {t} = useLingui();

    return <div className="flex sm:hidden w-full justify-end items-center gap-2">
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger className={cn(buttonVariants({variant: "secondary", size: "icon"}), "cursor-pointer")} aria-label={t`Venue actions`}>
                <Menu className="size-4"/>
            </DropdownMenuTrigger>
            <DropdownMenuPortal container={container ?? document.body}>
                <DropdownMenuContent align="end" className="w-52">
                    {location && <>
                        <DropdownMenuItem className="cursor-pointer" onClick={onCopyLocation}>
                            <CopyIcon className="size-4 mr-2"/>
                            <Trans>Copy location</Trans>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator/>
                    </>}
                    <div className="flex justify-center py-1.5">
                        <Rating onChange={onSetRating} value={rating} maxStars={5} color="var(--color-primary)" iconSize={16}
                                className="flex items-center leading-none"
                                aria-label={t({message: `Rating`, comment: `Star rating control`})}/>
                    </div>
                    <DropdownMenuItem className="cursor-pointer" onClick={() => onSetFavourited(!favourited)} aria-pressed={favourited}>
                        <HeartIcon className={cn("size-4 mr-2", favourited && "fill-primary stroke-primary")}/>
                        {favourited ? <Trans>Unfavourite</Trans> : <Trans>Favourite</Trans>}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onClick={() => onSetVisited(!visited)} aria-pressed={visited}>
                        <CheckIcon className={cn("size-4 mr-2", visited && "stroke-primary")} strokeWidth={3}/>
                        {visited ? <Trans>Mark unvisited</Trans> : <Trans>Mark visited</Trans>}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onClick={onOpenNotes} aria-pressed={!!note}>
                        <Pencil className={cn("size-4 mr-2", !!note && "fill-primary stroke-primary")}/>
                        {note ? <Trans>Edit note</Trans> : <Trans>Add note</Trans>}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem className="cursor-pointer" onClick={onToggleHidden} aria-pressed={hidden}>
                        <EyeOffIcon className={cn("size-4 mr-2", hidden && "stroke-primary")}/>
                        {hidden ? <Trans>Unhide venue</Trans> : <Trans>Hide venue</Trans>}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onClick={onOpenFlag}>
                        <FlagIcon className="size-4 mr-2"/> <Trans>Flag venue</Trans>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenuPortal>
        </DropdownMenu>
    </div>;
};

const VenueToolbarDesktop = ({favourited, visited, rating, hidden, note, location, onCopyLocation, onCopyLifestream, onSetFavourited, onSetVisited, onSetRating, onToggleHidden, onOpenNotes, onOpenFlag}: ToolbarActions) => {
    const {t} = useLingui();

    return <div className="hidden sm:flex items-center justify-between w-full">
        <div className="flex gap-1">
            {location && <ButtonGroup>
                <Tooltip>
                    <TooltipTrigger onClick={onCopyLocation} render={props =>
                        <Button size="icon" variant="secondary" className="cursor-pointer px-5 py-4" {...props} aria-label={t`Copy location`}>
                            <CopyIcon className="size-4"/>
                        </Button>}
                    />
                    <TooltipContent side="top" className="bg-muted text-muted-foreground"><Trans>Copy location</Trans></TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger onClick={onCopyLifestream} render={props =>
                        <Button size="icon" variant="secondary" className="cursor-pointer px-5 py-4" {...props} aria-label={t`Copy lifestream command`}>
                            <CopySlashIcon className="size-4"/>
                        </Button>}
                    />
                    <TooltipContent side="top" className="bg-muted text-muted-foreground"><Trans>Copy lifestream command</Trans></TooltipContent>
                </Tooltip>
            </ButtonGroup>}
        </div>

        <ButtonGroup className="gap-0.5">
            <Rating onChange={onSetRating} value={rating} maxStars={5} color="var(--color-primary)" iconSize={16}
                    className="px-5 flex items-center leading-none"
                    aria-label={t({message: `Rating`, comment: `Star rating control`})}/>
            <Tooltip>
                <TooltipTrigger onClick={() => onSetFavourited(!favourited)} render={props =>
                    <Button size="icon" variant="secondary" aria-label={t`Favourite`} aria-pressed={favourited}
                            className="group cursor-pointer px-5 py-4 aria-pressed:bg-primary aria-pressed:hover:bg-primary/75" {...props}>
                        <HeartIcon className="fill-secondary-foreground group-aria-pressed:fill-primary-foreground group-aria-pressed:stroke-primary-foreground size-4"/>
                    </Button>}
                />
                <TooltipContent side="top" className="bg-muted text-muted-foreground">{favourited ? t`Unfavourite` : t`Favourite`}</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger onClick={() => onSetVisited(!visited)} render={props =>
                    <Button variant="secondary" size="icon" aria-label={t`Visited`} aria-pressed={visited}
                            className="group cursor-pointer px-5 py-4 aria-pressed:bg-primary aria-pressed:hover:bg-primary/75" {...props}>
                        <CheckIcon className="group-aria-pressed:stroke-primary-foreground size-4" strokeWidth={3}/>
                    </Button>}
                />
                <TooltipContent side="top" className="bg-muted text-muted-foreground">{visited ? t`Mark unvisited` : t`Mark visited`}</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger onClick={onOpenNotes} render={props =>
                    <Button size="icon" variant="secondary"
                            className="group cursor-pointer px-5 py-4 aria-pressed:bg-primary aria-pressed:hover:bg-primary/75"
                            {...props} aria-label={t`Venue Notes`} aria-pressed={!!note}>
                        <Pencil className="fill-secondary-foreground group-aria-pressed:fill-primary-foreground group-aria-pressed:stroke-primary-foreground size-4"/>
                    </Button>}
                />
                <TooltipContent side="top" className="bg-muted text-muted-foreground">{note ? t`Edit note` : t`Add note`}</TooltipContent>
            </Tooltip>
        </ButtonGroup>

        <ButtonGroup>
            <Tooltip>
                <TooltipTrigger onClick={onToggleHidden} render={props =>
                    <Button size="icon" variant="secondary"
                            className="group cursor-pointer px-5 py-4 aria-pressed:bg-primary aria-pressed:hover:bg-primary/75"
                            aria-label={t`Hide venue`} aria-pressed={hidden} {...props}>
                        <EyeOffIcon className="group-aria-pressed:stroke-primary-foreground size-4"/>
                    </Button>}
                />
                <TooltipContent side="top" className="bg-muted text-muted-foreground">{hidden ? t`Unhide venue` : t`Hide venue`}</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger onClick={onOpenFlag} render={props =>
                    <Button size="icon" variant="secondary" className="cursor-pointer px-5 py-4" {...props} aria-label={t`Flag venue`}>
                        <FlagIcon className="size-4"/>
                    </Button>}
                />
                <TooltipContent side="top" className="bg-muted text-muted-foreground"><Trans>Flag venue</Trans></TooltipContent>
            </Tooltip>
        </ButtonGroup>
    </div>;
};
