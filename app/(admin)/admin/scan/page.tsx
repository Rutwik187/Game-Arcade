"use client";

import React, { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { toast } from "sonner";
import { Loader2, CheckCircle2, Ticket, XCircle, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminScanPage() {
  const [scanResult, setScanResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, onScanFailure);

    function onScanSuccess(decodedText: string) {
      try {
        const data = JSON.parse(decodedText);
        if (data.code) {
           handleVerify(data.code);
           scanner.clear();
        } else {
           toast.error("Invalid QR format");
        }
      } catch (e) {
        // Might be just the code string
        handleVerify(decodedText);
        scanner.clear();
      }
    }

    function onScanFailure(error: any) {
      // Intentionally empty - silent failure for every frame that doesn't have a QR
    }

    return () => {
      scanner.clear().catch(console.error);
    };
  }, []);

  const handleVerify = async (code: string) => {
    setVerifying(true);
    try {
      const res = await fetch(`/api/bookings?code=${code}`).then(r => r.json());
      if (res.success && res.data.length > 0) {
        setScanResult(res.data[0]);
      } else {
        toast.error("Booking not found");
        window.location.reload(); // Restart scanner
      }
    } catch (e) {
      toast.error("Error verifying code");
      window.location.reload();
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckIn = async () => {
    if (!scanResult) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${scanResult.id}/use`, {
        method: "POST"
      }).then(r => r.json());

      if (res.success) {
        toast.success("Customer checked in successfully!");
        setScanResult(null);
        window.location.reload(); // Restart scanner
      } else {
        toast.error(res.error || "Failed to check in");
      }
    } catch (e) {
      toast.error("Check-in error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-black uppercase tracking-tight">QR Scanner</h1>
        <Badge variant="outline" className="font-mono">HO-SCAN-V1</Badge>
      </div>

      {!scanResult ? (
        <Card className="border-2 border-dashed border-border/20 bg-background-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-primary" />
              Scan Customer Pass
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div id="reader" className="overflow-hidden rounded-xl border border-border/10 bg-black/20" />
            <p className="mt-4 text-sm text-center text-muted-foreground">
              Position the QR code within the frame to scan.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-primary/50 bg-background-elevated overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="bg-primary/10 p-4 border-b border-primary/20 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                <span className="font-display font-bold uppercase tracking-wider text-sm">Booking Found</span>
             </div>
             <span className="font-mono text-xs">{scanResult.bookingCode}</span>
           </div>
           <CardContent className="p-6 space-y-6">
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Customer</p>
                  <p className="font-bold text-lg">{scanResult.customerName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Activity</p>
                  <p className="font-bold text-lg">{scanResult.activity?.name || "Activity"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Date & Time</p>
                  <p className="font-body text-sm font-medium">{scanResult.bookingDate} • {scanResult.pricingOption?.label}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Players</p>
                   <p className="font-body text-sm font-medium">{scanResult.playerCount} Pax</p>
                </div>
             </div>

             <div className="pt-4 border-t border-border/10">
                <div className="flex items-center justify-between mb-6">
                   <span className="text-sm text-muted-foreground">Status:</span>
                   <Badge variant={scanResult.status} className="uppercase text-[10px]">{scanResult.status}</Badge>
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => { setScanResult(null); window.location.reload(); }}
                  >
                    RESCAN
                  </Button>
                  <Button 
                    variant="cta" 
                    className="flex-1" 
                    onClick={handleCheckIn}
                    disabled={loading || scanResult.status === "used" || scanResult.status === "cancelled"}
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : scanResult.status === "used" ? "ALREADY USED" : "USE PASS"}
                  </Button>
                </div>
                
                {scanResult.status === "used" && (
                   <div className="mt-4 p-4 bg-secondary/10 border border-secondary/20 rounded-xl flex flex-col items-center gap-2 text-secondary animate-in zoom-in-95 duration-300">
                      <CheckCircle2 className="w-8 h-8" />
                      <div className="text-center">
                         <p className="text-sm font-black uppercase tracking-widest">Pass Already Used</p>
                         {scanResult.usedAt && (
                           <p className="text-[10px] opacity-70 mt-1">
                             Redeemed on {new Date(scanResult.usedAt).toLocaleString()}
                           </p>
                         )}
                      </div>
                   </div>
                )}
                {scanResult.status === "cancelled" && (
                   <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex flex-col items-center gap-2 text-destructive animate-in shake-in duration-300">
                      <XCircle className="w-8 h-8" />
                      <p className="text-sm font-black uppercase tracking-widest">Booking Cancelled</p>
                   </div>
                )}
             </div>
           </CardContent>
        </Card>
      )}

      {verifying && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="font-display uppercase tracking-widest text-sm text-foreground">Verifying Booking...</p>
            </div>
        </div>
      )}
    </div>
  );
}
