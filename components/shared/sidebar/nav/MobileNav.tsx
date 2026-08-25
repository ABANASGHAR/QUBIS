"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme/theme-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useConversation } from "@/hooks/useConversation";
import { useNavigation } from "@/hooks/useNavigation";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { cn } from "@/lib/utils";

const MobileNav = () => {
  const paths = useNavigation();
  const { isActive } = useConversation();

  if (isActive) return null;

  return (
    <nav className="w-full shrink-0 lg:hidden">
      <div className="glass-strong rounded-2xl px-4 py-2 flex items-center justify-around h-16">
        {paths.map((path, id) => (
          <Tooltip key={id}>
            <TooltipTrigger asChild>
              <Link href={path.href} className="relative">
                <Button
                  size="icon"
                  variant={path.active ? "default" : "ghost"}
                  className={cn(
                    "transition-all duration-200",
                    path.active && "glow-primary"
                  )}
                >
                  {path.icon}
                </Button>
                {path.count ? (
                  <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-[10px] badge-glow bg-primary">
                    {path.count}
                  </Badge>
                ) : null}
              </Link>
            </TooltipTrigger>
            <TooltipContent className="glass">
              <p>{path.name}</p>
            </TooltipContent>
          </Tooltip>
        ))}

        <div className="w-px h-8 bg-border/50 mx-1" />

        <ThemeToggle />

        <div className="p-0.5 rounded-full glass">
          <UserButton
            appearance={{
              elements: { avatarBox: "w-7 h-7" },
            }}
          />
        </div>
      </div>
    </nav>
  );
};

export default MobileNav;