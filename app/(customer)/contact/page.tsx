"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ContactPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <ContactForm />
    </React.Suspense>
  );
}

function ContactForm() {
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type") || "Normal Enquiry";

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    enquiryType: initialType,
    message: ""
  });
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});
  const [sending, setSending] = React.useState(false);

  // Sync enquiryType if query param changes
  React.useEffect(() => {
    const type = searchParams.get("type");
    if (type) {
      setForm(prev => ({ ...prev, enquiryType: type }));
    }
  }, [searchParams]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message || !form.enquiryType) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSending(true);
    setErrors({});
    
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.details?.fieldErrors) {
          setErrors(data.details.fieldErrors);
        }
        throw new Error(data.error || "Failed to send message");
      }

      toast.success("Message sent! We'll get back to you shortly.");
      setForm({ name: "", email: "", phone: "", enquiryType: "Normal Enquiry", message: "" });
    } catch (error: any) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border/10 pt-8 md:pt-12 pb-10 md:pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display font-black text-3xl sm:text-5xl md:text-7xl uppercase text-foreground">
              Get In <span className="text-primary">Touch</span>
            </h1>
            <p className="font-body text-muted-foreground mt-2 max-w-2xl text-lg">
              Have questions? Want to book a group event? We&apos;d love to hear from you.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 md:mt-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left - Contact Info & Map */}
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Card className="bg-background-secondary border-border/10">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display uppercase text-sm font-bold text-foreground tracking-widest">Location</h3>
                    <p className="font-body text-sm text-muted-foreground mt-1">
                      LG Floor, Clover Hills Plaza,<br />
                      NIBM - Undri Road, Kondhwa, Pune 411048
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-background-secondary border-border/10">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-display uppercase text-sm font-bold text-foreground tracking-widest">Phone</h3>
                    <p className="font-body text-sm text-muted-foreground mt-1">
                      +91 86000 63778<br />
                      +91 97639 39392
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-background-secondary border-border/10">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display uppercase text-sm font-bold text-foreground tracking-widest">Email</h3>
                    <p className="font-body text-sm text-muted-foreground mt-1">
                      info@highoctane.in
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-background-secondary border-border/10">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-display uppercase text-sm font-bold text-foreground tracking-widest">Hours</h3>
                    <p className="font-body text-sm text-muted-foreground mt-1">
                      Mon–Fri: 1.00 PM – 9.30 PM<br />
                      Sat–Sun: 1.00 PM – 10.00 PM
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Map */}
            <div className="aspect-video rounded-xl overflow-hidden border border-border/10 bg-background-elevated">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.356899904741!2d73.9017116!3d18.4674861!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2eb09bc24676d%3A0x586549f184e65875!2sHigh%20Octane%20Amusement%20Limited!5e0!3m2!1sen!2sin!4v1776793064242!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Right - Contact Form */}
          <div>
            <Card className="bg-background-secondary border-border/10">
              <CardContent className="p-8">
                <h2 className="font-display font-black text-2xl uppercase text-foreground mb-6">Send Us A Message</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Your Name *</Label>
                    <Input placeholder="John Doe" value={form.name} onChange={(e) => handleChange("name", e.target.value)} />
                    {errors.name && <p className="text-xs text-destructive mt-1">{errors.name[0]}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Enquiry Type *</Label>
                    <Select
                      value={form.enquiryType}
                      onValueChange={(value) => handleChange("enquiryType", value)}
                    >
                      <SelectTrigger className="w-full h-10 bg-background-elevated border-border/10">
                        <SelectValue placeholder="Select enquiry type" />
                      </SelectTrigger>
                      <SelectContent className="bg-background-secondary border-border/10">
                        <SelectItem value="Normal Enquiry">Normal Enquiry</SelectItem>
                        <SelectItem value="Birthday Party">Birthday Party</SelectItem>
                        <SelectItem value="Kitty Party">Kitty Party</SelectItem>
                        <SelectItem value="Corporate Party">Corporate Party</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.enquiryType && <p className="text-xs text-destructive mt-1">{errors.enquiryType[0]}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Email Address *</Label>
                      <Input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => handleChange("email", e.target.value)} />
                      {errors.email && <p className="text-xs text-destructive mt-1">{errors.email[0]}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Phone Number</Label>
                      <Input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} />
                      {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone[0]}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-display text-xs uppercase tracking-widest text-muted-foreground">Message *</Label>
                    <Textarea
                      placeholder="Tell us how we can help..."
                      rows={5}
                      value={form.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      className="bg-background-elevated resize-none"
                    />
                    {errors.message && <p className="text-xs text-destructive mt-1">{errors.message[0]}</p>}
                  </div>
                  <Button variant="cta" size="lg" className="w-full" type="submit" disabled={sending}>
                    {sending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                    SEND MESSAGE
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
