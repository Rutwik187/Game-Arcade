import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminMobileNav } from "@/components/layout/admin-mobile-nav";
import { requireAdmin } from "@/lib/auth-helpers";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AdminSidebar className="w-[280px] hidden lg:flex shrink-0 border-r border-border/5" />
      <main className="flex-1 overflow-y-auto p-6 md:p-10 scroll-smooth relative">
        {/* Mobile Menu Toggle (Floating) */}
        <div className="lg:hidden fixed top-6 right-6 z-50">
           <AdminMobileNav />
        </div>
        
        <div className="max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
