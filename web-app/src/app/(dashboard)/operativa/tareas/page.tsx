import { TreasuryInbox } from "@/components/treasury-inbox/TreasuryInbox";

export default function TasksPage() {
    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] w-full overflow-hidden">
            <TreasuryInbox />
        </div>
    );
}
