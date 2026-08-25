import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Id } from "@/convex/_generated/dataModel";
import { getPresenceStatus } from "@/lib/presence";
import { BellOff, User } from "lucide-react";
import Link from "next/link";
import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  id: Id<"conversations">;
  imageUrl: string;
  username: string;
  lastMessageSender?: string;
  lastMessageContent?: string;
  unseenCount: number;
  /** Unix ms timestamp — from the other user's lastSeen field */
  lastSeen?: number | null;
  isMuted?: boolean;
};

const DMConversationItem = ({
  id,
  imageUrl,
  username,
  lastMessageSender,
  lastMessageContent,
  unseenCount,
  lastSeen,
  isMuted,
}: Props) => {
  const { isOnline } = getPresenceStatus(lastSeen);

  return (
    <Link href={`/conversations/${id}`} className="w-full group">
      <div
        className={cn(
          "glass rounded-xl p-3 flex flex-row items-center justify-between gap-3 transition-all duration-200 hover-lift",
          "hover:border-primary/30 cursor-pointer",
          unseenCount > 0 && "border-primary/20"
        )}
      >
        <div className="flex flex-row items-center gap-3 truncate">
          <div className="relative shrink-0">
            <Avatar className="w-10 h-10 ring-2 ring-border group-hover:ring-primary/30 transition-all">
              <AvatarImage src={imageUrl} />
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-semibold">
                <User className="w-4 h-4" />
              </AvatarFallback>
            </Avatar>

            {/* Online dot — real presence only */}
            {isOnline && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-background rounded-full shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
            )}
          </div>

          <div className="flex flex-col truncate">
            <h4
              className={cn(
                "truncate text-sm font-medium transition-colors group-hover:text-foreground flex items-center gap-1.5",
                unseenCount > 0 ? "text-foreground font-semibold" : "text-foreground/80"
              )}
            >
              <span className="truncate">{username}</span>
              {isMuted && <BellOff className="w-3 h-3 text-amber-400/80 shrink-0" title="Muted" />}
            </h4>
            {lastMessageSender && lastMessageContent ? (
              <span className="text-xs text-muted-foreground flex truncate gap-1">
                <p
                  className={cn(
                    "font-medium shrink-0",
                    unseenCount > 0 && "text-primary/70"
                  )}
                >
                  {lastMessageSender}:
                </p>
                <p className="truncate">{lastMessageContent}</p>
              </span>
            ) : (
              <p className="text-xs text-muted-foreground truncate italic">
                Start a conversation...
              </p>
            )}
          </div>
        </div>

        {unseenCount > 0 ? (
          <Badge className="badge-glow bg-primary text-primary-foreground shrink-0 min-w-5 h-5 flex items-center justify-center text-[10px] px-1.5">
            {unseenCount > 9 ? "9+" : unseenCount}
          </Badge>
        ) : null}
      </div>
    </Link>
  );
};

export default DMConversationItem;