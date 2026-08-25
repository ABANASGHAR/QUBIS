import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutationState } from "@/hooks/useMutationState";
import { cn } from "@/lib/utils";
import React from "react";
import { format } from "date-fns";
import { MoreHorizontal, Pin, PinOff, Trash2, FileText } from "lucide-react";
import { toast } from "sonner";
import { ConvexError } from "convex/values";

type Props = {
  id: Id<"messages">;
  conversationId: Id<"conversations">;
  fromCurrentUser: boolean;
  senderImage: string;
  senderName: string;
  lastByUser: boolean;
  content: string[];
  createdAt: number;
  seen?: React.ReactNode;
  type: string;
  isPinned?: boolean;
};

const Message = ({
  id,
  conversationId,
  fromCurrentUser,
  senderImage,
  senderName,
  lastByUser,
  content,
  createdAt,
  seen,
  type,
  isPinned,
}: Props) => {
  const { mutate: removeMessage, pending: removePending } = useMutationState(api.message.remove);
  const { mutate: pinMessage, pending: pinPending } = useMutationState(api.message.pin);
  const { mutate: unpinMessage, pending: unpinPending } = useMutationState(api.message.unpin);

  const formatTime = (timestamp: number) => {
    return format(timestamp, "HH:mm");
  };

  const handlePin = () => {
    if (isPinned) {
      unpinMessage({ conversationId })
        .then(() => toast.success("Message unpinned"))
        .catch((err) =>
          toast.error(err instanceof ConvexError ? err.data : "Failed to unpin")
        );
    } else {
      pinMessage({ messageId: id, conversationId })
        .then(() => toast.success("Message pinned to chat header"))
        .catch((err) =>
          toast.error(err instanceof ConvexError ? err.data : "Failed to pin")
        );
    }
  };

  const handleDelete = () => {
    removeMessage({ messageId: id })
      .then(() => toast.success("Message deleted"))
      .catch((err) =>
        toast.error(err instanceof ConvexError ? err.data : "Failed to delete message")
      );
  };

  return (
    <div
      className={cn("flex items-end gap-2 group relative", {
        "justify-end": fromCurrentUser,
        "justify-start": !fromCurrentUser,
      })}
    >
      {/* Avatar — left side for others */}
      {!fromCurrentUser && (
        <Avatar
          className={cn("w-7 h-7 shrink-0 mb-0.5 ring-1 ring-border transition-opacity", {
            "opacity-0": lastByUser,
          })}
        >
          <AvatarImage src={senderImage} />
          <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
            {senderName?.substring(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={cn("flex flex-col max-w-[70%] relative group/bubble", {
          "items-end": fromCurrentUser,
          "items-start": !fromCurrentUser,
        })}
      >
        {/* Sender name (only for first in a run, for others) */}
        {!fromCurrentUser && !lastByUser && (
          <span className="text-[10px] text-muted-foreground mb-1 ml-1 font-medium">
            {senderName?.split(" ")[0]}
          </span>
        )}

        {/* Pinned badge */}
        {isPinned && (
          <div className="flex items-center gap-1 text-[10px] text-amber-400 font-medium mb-1 px-1">
            <Pin className="w-3 h-3 fill-amber-400" />
            <span>Pinned</span>
          </div>
        )}

        {/* Bubble container with action trigger */}
        <div className="relative flex items-center gap-1">
          {/* Action trigger button (appears on hover) */}
          <div
            className={cn(
              "opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-0.5",
              fromCurrentUser ? "order-1" : "order-2"
            )}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-full glass p-0 text-muted-foreground hover:text-foreground"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={fromCurrentUser ? "end" : "start"} className="glass">
                <DropdownMenuItem
                  onClick={handlePin}
                  disabled={pinPending || unpinPending}
                  className="cursor-pointer text-xs"
                >
                  {isPinned ? (
                    <>
                      <PinOff className="w-3.5 h-3.5 mr-2" /> Unpin Message
                    </>
                  ) : (
                    <>
                      <Pin className="w-3.5 h-3.5 mr-2" /> Pin Message
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  disabled={removePending}
                  className="cursor-pointer text-xs text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Message
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Bubble content */}
          <div
            className={cn(
              "px-4 py-2.5 rounded-2xl text-sm leading-relaxed transition-all",
              fromCurrentUser ? "order-2" : "order-1",
              {
                /* Outgoing — gradient bubble */
                "bubble-gradient-out text-white rounded-br-sm": fromCurrentUser && !lastByUser,
                "bubble-gradient-out text-white": fromCurrentUser && lastByUser,

                /* Incoming — glass bubble */
                "bubble-gradient-in text-foreground rounded-bl-sm": !fromCurrentUser && !lastByUser,
                "bubble-gradient-in text-foreground": !fromCurrentUser && lastByUser,

                /* Pinned ring glow */
                "ring-1 ring-amber-400/50 shadow-[0_0_12px_rgba(251,191,36,0.2)]": isPinned,
              }
            )}
          >
            {type === "text" ? (
              <p className="break-words whitespace-pre-wrap break-all">{content}</p>
            ) : type === "image" ? (
              <div className="relative rounded-lg overflow-hidden max-w-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={content[0]} alt="Image attachment" className="w-full h-auto object-cover hover:opacity-90 transition-opacity cursor-pointer" onClick={() => window.open(content[0], '_blank')} />
              </div>
            ) : type === "video" ? (
              <div className="relative rounded-lg overflow-hidden max-w-sm">
                <video src={content[0]} controls className="w-full h-auto" />
              </div>
            ) : type === "file" ? (
              <a href={content[0]} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-2 rounded-xl bg-background/20 hover:bg-background/30 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-background/30 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <p className="text-sm font-medium truncate">Document</p>
                  <p className="text-[10px] opacity-70">Click to open/download</p>
                </div>
              </a>
            ) : null}
          </div>
        </div>

        {/* Timestamp */}
        <p
          className={cn("text-[10px] mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200", {
            "text-right text-muted-foreground": fromCurrentUser,
            "text-left text-muted-foreground": !fromCurrentUser,
          })}
        >
          {formatTime(createdAt)}
        </p>

        {/* Seen receipt */}
        {seen && <div className="mt-0.5">{seen}</div>}
      </div>

      {/* Avatar — right side for self */}
      {fromCurrentUser && (
        <Avatar
          className={cn("w-7 h-7 shrink-0 mb-0.5 ring-1 ring-primary/30 transition-opacity", {
            "opacity-0": lastByUser,
          })}
        >
          <AvatarImage src={senderImage} />
          <AvatarFallback className="bg-gradient-to-br from-primary to-[hsl(262,90%,55%)] text-white text-xs font-semibold">
            {senderName?.substring(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export default Message;