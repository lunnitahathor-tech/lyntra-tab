"use client";

import React, { memo, useMemo } from "react";
import { EnterpriseShell } from "@/shared/layout/enterprise/EnterpriseShell";
import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { CommandPalette } from "@/components/commands/CommandPalette";
import { GlobalChatPanel } from "@/components/chat/GlobalChatPanel";

type DashboardLayoutProps = Readonly<{
    children: React.ReactNode;
}>;

const DashboardOverlays = memo(function DashboardOverlays() {
    return (
        <>
            <AssistantPanel />
            <CommandPalette />
            <GlobalChatPanel />
        </>
    );
});

export default function DashboardLayout({
    children,
}: DashboardLayoutProps) {
    const content = useMemo(() => children, [children]);

    return (
        <EnterpriseShell>
            {content}
            <DashboardOverlays />
        </EnterpriseShell>
    );
}
