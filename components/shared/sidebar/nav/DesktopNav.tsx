"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme/theme-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useNavigation } from "@/hooks/useNavigation";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { cn } from "@/lib/utils";

const DesktopNav = () => {
  const paths = useNavigation();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:items-center lg:h-full lg:w-16 lg:py-4 lg:px-2 glass-strong rounded-2xl shrink-0">
      {/* Logo mark */}
      <div className="flex flex-col items-center gap-6 w-full">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-[hsl(262,90%,55%)] flex items-center justify-center shadow-lg shadow-primary/40 mb-2">
          <span className="text-white font-bold text-sm leading-none">Q</span>
        </div>

        {/* Nav items */}
        <nav className="w-full">
          <ul className="flex flex-col items-center gap-3">
            {paths.map((path, id) => (
              <li key={id} className="relative w-full flex justify-center">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link href={path.href} className="relative block">
                      <Button
                        size="icon"
                        variant={path.active ? "default" : "ghost"}
                        className={cn(
                          "relative transition-all duration-200",
                          path.active && "glow-primary shadow-lg"
                        )}
                      >
                        {path.icon}
                      </Button>
                      {path.active && (
                        <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
                      )}
                      {path.count ? (
                        <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-[10px] badge-glow bg-primary">
                          {path.count}
                        </Badge>
                      ) : null}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="glass font-medium">
                    <p>{path.name}</p>
                  </TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom controls */}
      <div className="flex flex-col items-center gap-3">
        <ThemeToggle />
        <div className="p-0.5 rounded-full glass">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-8 h-8",
              },
            }}
          />
        </div>
      </div>
    </aside>
  );
};

export default DesktopNav;