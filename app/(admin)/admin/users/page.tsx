import { requireAdmin } from "@/lib/auth-helpers";
import { UsersTable } from "@/components/admin/users-table";
import { Users as UsersIcon } from "lucide-react";

export const metadata = {
  title: "User Management | High Octane Admin",
  description: "Manage users, admins, and permissions.",
};

export default async function UsersPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-black text-foreground uppercase tracking-tight flex items-center gap-3">
            <UsersIcon className="w-8 h-8 text-primary" />
            User Management
          </h1>
          <p className="text-muted-foreground font-body mt-1">
            Manage your administrators and platform users.
          </p>
        </div>
      </div>

      <UsersTable />
    </div>
  );
}
