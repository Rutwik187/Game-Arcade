"use client";

import { QRCodeSVG } from "qrcode.react";

export function QRDisplay({ value, size = 200 }: { value: string, size?: number }) {
  return (
    <div className="bg-white p-4 rounded-xl border-4 border-white/10 shadow-xl inline-block">
      <QRCodeSVG value={value} size={size} level="M" />
    </div>
  );
}
