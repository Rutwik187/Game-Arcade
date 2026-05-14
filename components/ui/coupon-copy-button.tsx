"use client";

import * as React from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface CouponCopyButtonProps {
  code: string;
  accentColor?: string;
}

export function CouponCopyButton({ code, accentColor = "#00BCD4" }: CouponCopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success(`Code ${code} copied to clipboard!`);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy code");
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-full text-white text-xs transition-all duration-300 active:scale-95",
        copied ? "bg-green-500" : ""
      )}
      style={{ background: copied ? undefined : accentColor }}
      title="Copy Code"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 animate-in zoom-in duration-300" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </button>
  );
}
