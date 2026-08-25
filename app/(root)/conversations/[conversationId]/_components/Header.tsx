import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { getPresenceStatus } from "@/lib/presence";
import { Bell, BellOff, CircleArrowLeft, Phone, Pin, Settings, Video, X } from "lucide-react";
import Link from "next/link";
import React, { Dispatch, SetStateAction } from "react";
import { Id } from "@/convex/_generated/dataModel";

type Props = {
  imageUrl?: string;
  name: string;
  /** Unix ms timestamp of when the other user was last seen online */
  lastSeen?: number | null;
  isMuted?: boolean;
  onToggleMute?: () => void;
  pinnedMessage?: {
    _id: Id<"messages">;
    content: string;
    senderName: string;
  } | null;
  onUnpin?: () => void;
  options?: {
    label: string;
    destructive: boolean;
    onClick: () => void;
  }[];
  setCallType: Dispatch<SetStateAction<"audio" | "video" | null>>;
};

const Header = ({
  imageUrl,
  name,
  lastSeen,
  isMuted,
  onToggleMute,
  pinnedMessage,
  onUnpin,
  options,
  setCallType,
}: Props) => {
  const { label: presenceLabel, isOnline } = getPresenceStatus(lastSeen);

  const allOptions = [
    ...(onToggleMute
      ? [
          {
            label: isMuted ? "Unmute Notifications" : "Mute Notifications",
            destructive: false,
            onClick: onToggleMute,
          },
        ]
      : []),
    ...(options || []),
  ];

  return (
    <div className="flex flex-col gap-2 shrink-0">
      <div className="glass rounded-xl flex items-center p-3 justify-between">
        <div className="flex items-center gap-3">
          <Link
            className="block lg:hidden hover:text-primary transition-colors"
            href="/conversations"
          >
            <CircleArrowLeft className="w-5 h-5" />
          </Link>

          <div className="relative">
            <Avatar className="w-9 h-9 ring-2 ring-primary/30">
              <AvatarImage src={imageUrl} />
              <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold text-sm">
                {name?.substring(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            {/* Online indicator dot — only shown when truly online */}
            {isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-background rounded-full shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            )}
          </div>

          <div>
            <h2 className="font-semibold text-sm leading-none flex items-center gap-1.5">
              {name}
              {isMuted && <BellOff className="w-3 h-3 text-amber-400/80 inline" title="Muted" />}
            </h2>
            <p
              className={cn("text-xs mt-0.5 transition-colors", {
                "text-emerald-400": isOnline,
                "text-muted-foreground": !isOnline,
              })}
            >
              {presenceLabel}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCallType("audio")}
            className="hover:bg-primary/10 hover:text-primary"
            title="Voice call"
          >
            <Phone className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCallType("video")}
            className="hover:bg-primary/10 hover:text-primary"
            title="Video call"
          >
            <Video className="w-4 h-4" />
          </Button>

          {allOptions.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:bg-primary/10 hover:text-primary"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass">
                {allOptions.map((option, id) => (
                  <DropdownMenuItem
                    key={id}
                    onClick={option.onClick}
                    className={cn("font-medium cursor-pointer flex items-center gap-2", {
                      "text-destructive focus:text-destructive": option.destructive,
                    })}
                  >
                    {option.label.includes("Mute") ? (
                      isMuted ? (
                        <Bell className="w-3.5 h-3.5" />
                      ) : (
                        <BellOff className="w-3.5 h-3.5" />
                      )
                    ) : null}
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {/* Pinned message banner */}
      {pinnedMessage && (
        <div className="glass rounded-xl p-2.5 px-3 flex items-center justify-between gap-3 text-xs border border-amber-400/30 bg-amber-400/5 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2.5 truncate">
            <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400" />
            <div className="truncate">
              <span className="font-semibold text-amber-400 mr-1.5">{pinnedMessage.senderName}:</span>
              <span className="text-foreground/90 truncate">{pinnedMessage.content}</span>
            </div>
          </div>
          {onUnpin && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onUnpin}
              className="h-6 w-6 shrink-0 rounded-full hover:bg-amber-400/20 text-amber-400"
              title="Unpin message"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Header;