"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<typeof Input> & { label: string; icon: LucideIcon };

const INPUT_STYLE = "h-11 rounded-xl border-border bg-muted/50 pl-10 focus-visible:border-primary focus-visible:ring-primary/30";

/** Labelled input with a leading icon; password fields get a show/hide toggle. */
export function IconInput({ label, icon: Icon, id, type, className, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputId = id ?? props.name;

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="text-[13px] font-semibold">
        {label}
      </Label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
        <Input
          id={inputId}
          type={isPassword && visible ? "text" : type}
          className={cn(INPUT_STYLE, isPassword && "pr-11", className)}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground/60 transition-colors hover:text-foreground"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
