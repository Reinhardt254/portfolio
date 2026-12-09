"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import PageHeader from "@/components/dashboard/PageHeader";
import { authClient } from "@/lib/auth-client";
import { ROLES, type UserRole } from "@/lib/roles";
import {
  ChevronLeft,
  ChevronRight,
  Shield,
  Trash2,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const USERS_PER_PAGE = 8;

type UserRow = {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  image: string | null;
  createdAt: string;
  blogCount: number;
  commentCount: number;
};

export default function UsersPage() {
  const { data: session } = authClient.useSession();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<UserRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/users");
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not load users");
      }
      setUsers(data.data || []);
    } catch (error) {
      console.error(error);
      toast.error("Could not load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (user) =>
        user.email.toLowerCase().includes(query) ||
        (user.name && user.name.toLowerCase().includes(query))
    );
  }, [users, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / USERS_PER_PAGE)
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * USERS_PER_PAGE;
    return filteredUsers.slice(start, start + USERS_PER_PAGE);
  }, [filteredUsers, page]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      setUpdatingId(userId);
      const response = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not update role");
      }
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, role: data.data.role } : user
        )
      );
      toast.success("Role updated");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Could not update role"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      setDeleting(true);
      const response = await fetch(`/api/users/${pendingDelete.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not delete user");
      }
      setUsers((prev) => prev.filter((user) => user.id !== pendingDelete.id));
      setPendingDelete(null);
      toast.success("User deleted");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Could not delete user"
      );
    } finally {
      setDeleting(false);
    }
  };

  const rangeStart =
    filteredUsers.length === 0 ? 0 : (page - 1) * USERS_PER_PAGE + 1;
  const rangeEnd = Math.min(page * USERS_PER_PAGE, filteredUsers.length);

  return (
    <>
      <PageHeader
        title="Users"
        description={`${users.length} ${
          users.length === 1 ? "account" : "accounts"
        }`}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search by name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search users"
          className="max-w-md"
        />
        {filteredUsers.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Showing {rangeStart}-{rangeEnd} of {filteredUsers.length}
          </p>
        ) : null}
      </div>

      {loading ? (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_auto_auto_auto] md:items-center"
              >
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-8 w-20 justify-self-end" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-lg border border-border bg-card px-4 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            {search ? "No users match that search." : "No users yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden grid-cols-[1fr_auto_auto_auto] gap-4 border-b border-border px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground md:grid">
            <span>User</span>
            <span>Role</span>
            <span className="text-right">Activity</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-border">
            {paginatedUsers.map((user) => {
              const isSelf = session?.user?.id === user.id;
              return (
                <li
                  key={user.id}
                  className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_auto_auto_auto] md:items-center md:gap-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name || "Unnamed user"}
                      {isSelf ? (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          (you)
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Joined {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      className={
                        user.role === "admin"
                          ? "bg-blue-600/15 text-blue-700 dark:text-blue-300"
                          : "bg-muted text-foreground"
                      }
                    >
                      {user.role === "admin" ? (
                        <span className="inline-flex items-center gap-1">
                          <Shield className="h-3 w-3" aria-hidden="true" />
                          admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <UserRound className="h-3 w-3" aria-hidden="true" />
                          user
                        </span>
                      )}
                    </Badge>
                    <Select
                      value={user.role}
                      disabled={updatingId === user.id || isSelf}
                      onChange={(event) =>
                        handleRoleChange(
                          user.id,
                          event.target.value as UserRole
                        )
                      }
                      className="w-[120px]"
                      aria-label={`Role for ${user.email}`}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="text-xs text-muted-foreground md:text-right">
                    <p>{user.blogCount} posts</p>
                    <p>{user.commentCount} comments</p>
                  </div>

                  <div className="md:justify-self-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSelf}
                      onClick={() => setPendingDelete(user)}
                      aria-label={`Delete ${user.email}`}
                      className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="mr-1 h-4 w-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 ? (
            <nav
              aria-label="Users pagination"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3"
            >
              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-current={page === pageNumber ? "page" : undefined}
                      className={cn(
                        "min-h-9 min-w-9 rounded-md border text-xs font-medium transition-colors cursor-pointer",
                        page === pageNumber
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-border text-foreground hover:bg-muted"
                      )}
                    >
                      {pageNumber}
                    </button>
                  )
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          ) : null}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete this user?"
        description={
          pendingDelete
            ? `${pendingDelete.email} will be removed permanently, including their sessions and comments.`
            : "This user will be removed permanently."
        }
        loading={deleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
