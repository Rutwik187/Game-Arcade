"use client";

import React, { useEffect, useState, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { toast } from "sonner";
import { Loader2, CheckCircle2, Ticket, XCircle, Camera, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Sub-component to manage the scanner lifecycle safely
function LiveScanner({ onScan, onError }: { 
  onScan: (text: string) => void, 
  onError: (err: string) => void 
}) {
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    // This effect runs once when the component mounts
    // Because this component is conditionally rendered, 
    // we know the '#reader' div exists in the DOM now.
    const html5QrCode = new Html5Qrcode("reader");
    scannerRef.current = html5QrCode;

    const startScanner = async () => {
      try {
        await html5QrCode.start(
          { facingMode: "environment" },
          { 
            fps: 10, 
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0
          },
          (text) => onScan(text),
          () => { /* quiet fail for frames without QRs */ }
        );
      } catch (err) {
        console.error("Error starting scanner:", err);
        onError("Could not access camera. Please check permissions.");
      }
    };

    startScanner();

    return () => {
      // Cleanup: stop scanner when this components unmounts
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="relative aspect-square md:aspect-video bg-black flex items-center justify-center">
      <div id="reader" className="w-full h-full" />
      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40">
        <div className="w-full h-full border-2 border-primary/50 rounded-lg relative">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary" />
        </div>
      </div>
    </div>
  );
}

export default function AdminScanPage() {
  const [scanResult, setScanResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const handleVerify = async (bookingCode: string) => {
    setVerifying(true);
    try {
      const res = await fetch(`/api/bookings?code=${encodeURIComponent(bookingCode)}`, { cache: 'no-store' }).then(r => r.json());
      if (res.success && res.data.length > 0) {
        setScanResult(res.data[0]);
      } else {
        toast.error("Booking not found for code: " + bookingCode);
      }
    } catch (e) {
      toast.error("Error verifying code");
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyById = async (id: string) => {
    setVerifying(true);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, { cache: 'no-store' }).then(r => r.json());
      if (res.success && res.data) {
        setScanResult(res.data);
      } else {
        toast.error("Booking not found");
      }
    } catch (e) {
      toast.error("Error verifying booking");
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
        // Simple delay to let the user see the success state
        setTimeout(() => setScanResult(null), 2000);
      } else {
        toast.error(res.error || "Failed to check in");
      }
    } catch (e) {
      toast.error("Check-in error");
    } finally {
      setLoading(false);
    }
  };

  const onScanSuccess = (text: string) => {
    // Prevent re-scanning while already verifying or showing a result
    if (verifying || scanResult) return;

    try {
      const data = JSON.parse(text);
      if (data.code) {
        // Standard QR format: {"code":"HO-2026-XXXXXXXX","activityId":"...","date":"..."}
        handleVerify(data.code);
      } else {
        // Unknown JSON structure, treat as raw text
        handleVerify(text);
      }
    } catch {
      // Not JSON — could be a raw bookingCode like "HO-2026-XXXXXXXX" or a UUID
      // If it looks like a UUID (36 chars with dashes), try fetching by ID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text);
      if (isUUID) {
        handleVerifyById(text);
      } else {
        handleVerify(text);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-black uppercase tracking-tight">QR Scanner</h1>
        <Badge variant="outline" className="font-mono">HO-SCAN-V2.1</Badge>
      </div>

      {!scanResult ? (
        <Card className="border-2 border-dashed border-border/20 bg-background-elevated overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                Live Scanner
              </div>
              {cameraError && (
                <Button variant="ghost" size="sm" onClick={() => window.location.reload()} className="h-8 gap-2 text-xs">
                  <RefreshCw className="w-3 h-3" /> Retry
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {cameraError ? (
              <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
                <XCircle className="w-12 h-12 text-destructive" />
                <div className="space-y-1">
                  <p className="font-bold text-foreground">{cameraError}</p>
                  <p className="text-sm text-muted-foreground">Make sure you have granted camera permissions in your browser settings.</p>
                </div>
                <Button onClick={() => window.location.reload()} variant="outline">Try Again</Button>
              </div>
            ) : (
              <LiveScanner 
                onScan={onScanSuccess} 
                onError={(err) => {
                  setCameraError(err);
                  toast.error(err);
                }} 
              />
            )}
            <div className="p-6">
              <p className="text-sm text-center text-muted-foreground flex items-center justify-center gap-2">
                <Ticket className="w-4 h-4" />
                Position the QR code within the frame to scan.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-primary/50 bg-background-elevated overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className={`p-4 border-b flex items-center justify-between ${
             scanResult.status === 'used' ? 'bg-secondary/10 border-secondary/20' : 
             scanResult.status === 'cancelled' ? 'bg-destructive/10 border-destructive/20' : 
             'bg-primary/10 border-primary/20'
           }`}>
             <div className="flex items-center gap-2">
                {scanResult.status === 'confirmed' ? (
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                ) : scanResult.status === 'used' ? (
                  <Ticket className="w-5 h-5 text-secondary" />
                ) : (
                  <XCircle className="w-5 h-5 text-destructive" />
                )}
                <span className="font-display font-bold uppercase tracking-wider text-sm">
                  {scanResult.status === 'confirmed' ? 'Booking Found' : 
                   scanResult.status === 'used' ? 'Pass Used' : 'Booking Cancelled'}
                </span>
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
                   <p className="font-bold text-lg truncate">{scanResult.activity?.name || "Activity"}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Date & Time</p>
                   <p className="font-body text-sm font-medium">
                     {scanResult.bookingDate} • {scanResult.pricingOption?.label}
                   </p>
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
                    onClick={() => setScanResult(null)}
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
                   <div className="mt-4 p-4 bg-secondary/10 border border-secondary/20 rounded-xl flex flex-col items-center gap-2 text-secondary">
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
                   <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex flex-col items-center gap-2 text-destructive">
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
