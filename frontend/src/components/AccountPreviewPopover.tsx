import { useNavigate } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { StatusBadge, PlanBadge } from "@/components/StatusBadge";
import { LimitBar } from "@/components/LimitBar";
import type { Account } from "@/types";

interface Props {
  account: Account;
  children: React.ReactNode;
}

export function AccountPreviewPopover({ account, children }: Props) {
  const navigate = useNavigate();

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80" side="right" align="start">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-sm leading-tight">{account.name}</p>
              <p className="font-mono text-xs text-muted-foreground mt-0.5">{account.upfluence_id}</p>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <PlanBadge plan={account.plan} />
            </div>
          </div>

          <StatusBadge status={account.status} />

          <div className="space-y-2 pt-1">
            <LimitBar label="Seats" usage={account.seat_usage} limit={account.seat_limit} />
            <LimitBar label="Campaigns" usage={account.campaign_usage} limit={account.campaign_limit} />
            <LimitBar label="Streams" usage={account.stream_usage} limit={account.stream_limit} />
          </div>

          <Button
            size="sm"
            className="w-full mt-1"
            onClick={() => navigate(`/accounts/${account.upfluence_id}`)}
          >
            Open account
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
