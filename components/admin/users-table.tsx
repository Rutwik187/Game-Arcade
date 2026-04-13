"use client";

import { useState, useEffect } from "react";
import { 
  Search, 
  MoreHorizontal, 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  UserMinus, 
  Ban, 
  Unlock,
  CheckCircle2,
  XCircle,
  Loader2
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
  role?: string | null;
  banned?: boolean | null;
  banReason?: string | null;
  banExpires?: Date | null;
};

export function UsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isActionLoading, setIsActionLoading] = useState<string | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      console.log("Fetching users with authClient.admin.listUsers...");
      const response = await authClient.admin.listUsers({
        query: {
          limit: 100,
        },
      });
      
      console.log("Better Auth Response:", response);

      if (response.error) {
        console.error("Better Auth Error:", response.error);
        toast.error(`Error: ${response.error.message || "Failed to load users"}`);
        return;
      }

      if (response.data) {
        setUsers(response.data.users as unknown as User[]);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: "user" | "admin") => {
    setIsActionLoading(userId);
    try {
      const { error } = await authClient.admin.setRole({
        userId,
        role: newRole,
      });
      if (error) throw error;
      toast.success(`User role updated to ${newRole}`);
      await fetchUsers();
    } catch (error) {
      toast.error("Failed to update user role");
    } finally {
      setIsActionLoading(null);
    }
  };

  const handleBanUser = async (userId: string, ban: boolean) => {
    setIsActionLoading(userId);
    try {
      if (ban) {
        const { error } = await authClient.admin.banUser({
          userId,
        });
        if (error) throw error;
        toast.success("User banned successfully");
      } else {
        const { error } = await authClient.admin.unbanUser({
          userId,
        });
        if (error) throw error;
        toast.success("User unbanned successfully");
      }
      await fetchUsers();
    } catch (error) {
      toast.error(ban ? "Failed to ban user" : "Failed to unban user");
    } finally {
      setIsActionLoading(null);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background-elevated border-border/10 focus:border-primary/50 transition-colors"
          />
        </div>
        {isLoading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
      </div>

      <div className="rounded-xl border border-border/10 bg-background-secondary overflow-hidden backdrop-blur-sm">
        <Table>
          <TableHeader className="bg-background-elevated/50">
            <TableRow className="hover:bg-transparent border-border/10">
              <TableHead className="w-[250px] text-foreground font-display uppercase tracking-wider text-xs">User</TableHead>
              <TableHead className="text-foreground font-display uppercase tracking-wider text-xs">Role</TableHead>
              <TableHead className="text-foreground font-display uppercase tracking-wider text-xs">Status</TableHead>
              <TableHead className="text-foreground font-display uppercase tracking-wider text-xs">Joined</TableHead>
              <TableHead className="text-right text-foreground font-display uppercase tracking-wider text-xs">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="animate-pulse border-border/5">
                  <TableCell><div className="h-10 w-40 bg-muted/20 rounded-md" /></TableCell>
                  <TableCell><div className="h-6 w-16 bg-muted/20 rounded-full" /></TableCell>
                  <TableCell><div className="h-6 w-20 bg-muted/20 rounded-full" /></TableCell>
                  <TableCell><div className="h-4 w-24 bg-muted/20 rounded-md" /></TableCell>
                  <TableCell className="text-right"><div className="h-8 w-8 bg-muted/20 rounded-md ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-body">
                  No users found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id} className="group hover:bg-background-elevated/50 border-border/5 transition-all">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-border/10 group-hover:border-primary/30 transition-colors">
                        <AvatarImage src={user.image || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary font-display font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-body font-medium text-foreground group-hover:text-primary transition-colors">
                          {user.name}
                        </span>
                        <span className="font-body text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.role === "admin" ? (
                      <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 flex items-center gap-1 w-fit">
                        <ShieldCheck className="w-3 h-3" />
                        Admin
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground border-border/20 flex items-center gap-1 w-fit">
                        <Shield className="w-3 h-3" />
                        User
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {user.banned ? (
                        <Badge variant="cancelled" className="flex items-center gap-1 w-fit">
                          <Ban className="w-3 h-3" />
                          Banned
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3" />
                          Active
                        </Badge>
                      )}
                      {user.emailVerified && (
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <ShieldCheck className="w-2.5 h-2.5 text-blue-400" />
                          Verified
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-body text-sm text-muted-foreground">
                    {format(new Date(user.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0" disabled={isActionLoading === user.id}>
                          {isActionLoading === user.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <MoreHorizontal className="h-4 w-4" />
                          )}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 bg-background-elevated border-border/10 text-foreground">
                        <DropdownMenuLabel className="font-display text-xs uppercase tracking-widest text-muted-foreground">Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-border/10" />
                        
                        {user.role === "admin" ? (
                          <DropdownMenuItem 
                            onClick={() => handleRoleChange(user.id, "user")}
                            className="text-amber-500 focus:text-amber-500 hover:bg-amber-500/10 cursor-pointer"
                          >
                            <UserMinus className="mr-2 h-4 w-4" />
                            Demote to User
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem 
                            onClick={() => handleRoleChange(user.id, "admin")}
                            className="text-primary focus:text-primary hover:bg-primary/10 cursor-pointer"
                          >
                            <ShieldCheck className="mr-2 h-4 w-4" />
                            Promote to Admin
                          </DropdownMenuItem>
                        )}

                        <DropdownMenuSeparator className="bg-border/10" />

                        {user.banned ? (
                          <DropdownMenuItem 
                            onClick={() => handleBanUser(user.id, false)}
                            className="text-emerald-500 focus:text-emerald-500 hover:bg-emerald-500/10 cursor-pointer"
                          >
                            <Unlock className="mr-2 h-4 w-4" />
                            Unlock Account
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem 
                            onClick={() => handleBanUser(user.id, true)}
                            className="text-destructive focus:text-destructive hover:bg-destructive/10 cursor-pointer"
                          >
                            <Ban className="mr-2 h-4 w-4" />
                            Ban User
                          </DropdownMenuItem>
                        )}
                        
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
