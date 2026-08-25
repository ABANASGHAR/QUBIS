"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutationState } from "@/hooks/useMutationState";
import { ConvexError } from "convex/values";
import { Check, User, X } from "lucide-react";
import React from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = {
  id: Id<"requests">;
  imageUrl: string;
  username: string;
  email: string;
};

const Request = ({ id, imageUrl, username, email }: Props) => {
  const { mutate: denyRequest, pending: denyPending } = useMutationState(api.request.deny);
  const { mutate: acceptRequest, pending: acceptPending } = useMutationState(api.request.accept);

  const anyPending = acceptPending || denyPending;

  return (
    <div className={cn(
      "glass rounded-xl p-3 w-full flex flex-row items-center justify-between gap-3 hover-lift transition-all duration-200",
      anyPending && "opacity-60 pointer-events-none"
    )}>
      <div className="flex items-center gap-3 truncate">
        <Avatar className="w-10 h-10 ring-2 ring-border shrink-0">
          <AvatarImage src={imageUrl} />
          <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
            <User className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col truncate">
          <h4 className="truncate text-sm font-semibold">{username}</h4>
          <p className="text-xs text-muted-foreground truncate">{email}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Accept */}
        <Button
          disabled={anyPending}
          size="icon"
          className="w-8 h-8 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/20"
          variant="ghost"
          onClick={() => {
            acceptRequest({ id })
              .then(() => toast.success("Friend request accepted! 🎉"))
              .catch((error) =>
                toast.error(error instanceof ConvexError ? error.data : "Unexpected error occurred")
              );
          }}
        >
          <Check className="w-4 h-4" />
        </Button>

        {/* Deny */}
        <Button
          disabled={anyPending}
          size="icon"
          className="w-8 h-8 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive hover:text-destructive/80 border border-destructive/20"
          variant="ghost"
          onClick={() => {
            denyRequest({ id })
              .then(() => toast.success("Friend request declined"))
              .catch((error) =>
                toast.error(error instanceof ConvexError ? error.data : "Unexpected error occurred")
              );
          }}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default Request;