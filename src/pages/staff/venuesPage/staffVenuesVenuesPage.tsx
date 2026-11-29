import React, {memo, useCallback, useState} from 'react';
import {DefaultPageLayout} from "@/pageLayouts/defaultPageLayout.tsx";
import {SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem} from "@/components/ui/shadcn/sidebar.tsx";
import {FilterMenuItem} from "@/components/filterMenu/FilterMenuItem.tsx";
import {HourglassIcon} from "lucide-react";
import {msg} from "@lingui/core/macro";
import {StaffVenuesPageContent} from "@/pages/staff/venuesPage/staffVenuesPageContent.tsx";
import {Search} from "@/components/search/search.tsx";
import {Trans} from "@lingui/react/macro";

export const StaffVenuesVenuesPage = memo(() => {
  const [ search, setSearch ] = useState("");
  const onSearchCallback = useCallback((s:string) => setSearch(s), []);
  const [pendingOnly, setPendingOnly] = useState(false);
  const onPendingClickCallback = useCallback(() => setPendingOnly(p => !p), []);

  return <DefaultPageLayout>
    <DefaultPageLayout.Panel>
      <SidebarGroup>
        <Search onSearch={onSearchCallback} />
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel className="uppercase font-bold"><Trans>Status</Trans></SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem>
            <FilterMenuItem isActive={pendingOnly}
                            name={msg`Pending approval`}
                            icon={<HourglassIcon/>}
                            ButtonElement={SidebarMenuButton}
                            onClick={onPendingClickCallback}/>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </DefaultPageLayout.Panel>
    <DefaultPageLayout.Page>
      <StaffVenuesPageContent search={search} pendingOnly={pendingOnly} />
    </DefaultPageLayout.Page>
  </DefaultPageLayout>
});








