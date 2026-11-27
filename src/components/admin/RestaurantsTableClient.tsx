"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Plus,
  Power,
  Search,
  Trash2,
} from "lucide-react";

export interface RestaurantTableItem {
  id: string;
  restaurant_code: string;
  name: string;
  owner_name: string;
  contact_number: string | null;
  location: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  restaurant_members: {
    id: string;
    authorized_email: string;
    is_active: boolean;
  }[];
  restaurant_assets: { id: string }[];
}

export function RestaurantsTableClient({
  initialRestaurants,
}: {
  initialRestaurants: RestaurantTableItem[];
}) {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState(initialRestaurants);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">(
    "all"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants.filter((rest) => {
      if (statusFilter !== "all" && rest.status !== statusFilter) return false;
      if (!q) return true;
      const emailMatch = rest.restaurant_members.some((m) =>
        m.authorized_email.toLowerCase().includes(q)
      );
      return (
        rest.name.toLowerCase().includes(q) ||
        rest.restaurant_code.toLowerCase().includes(q) ||
        rest.owner_name.toLowerCase().includes(q) ||
        (rest.location ?? "").toLowerCase().includes(q) ||
        emailMatch
      );
    });
  }, [restaurants, search, statusFilter]);

  const handleToggleStatus = async (rest: RestaurantTableItem) => {
    setBusyId(rest.id);
    setError(null);
    const nextStatus = rest.status === "active" ? "inactive" : "active";
    try {
      const res = await fetch(`/api/admin/restaurants/${rest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Status update failed.");
      setRestaurants((prev) =>
        prev.map((item) =>
          item.id === rest.id ? { ...item, status: nextStatus } : item
        )
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (rest: RestaurantTableItem) => {
    if (
      !window.confirm(
        `Delete "${rest.name}" (${rest.restaurant_code})? This will remove all authorized emails, asset records, and private storage files for this restaurant.`
      )
    ) {
      return;
    }

    setBusyId(rest.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/restaurants/${rest.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete restaurant.");
      setRestaurants((prev) => prev.filter((item) => item.id !== rest.id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
            RESTAURANT MANAGEMENT
          </p>
          <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817]">
            Restaurants
          </h1>
          <p className="mt-1 text-[14px] text-[#5C544D]">
            Add, inspect, activate/deactivate, or manage isolated asset portals
            for restaurant clients.
          </p>
        </div>

        <Link
          href="/admin/restaurants/new"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E66B50] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Restaurant</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-[24px] border border-[#DFD5C5] bg-[#FAF7F1] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#82786F]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by restaurant, ID, owner, location, or Google email..."
            className="w-full rounded-full border border-[#DFD5C5] bg-[#F5F0E7] py-2.5 pr-4 pl-10 text-[13.5px] text-[#191817] placeholder:text-[#82786F] focus:border-[#E66B50] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#F5F0E7] p-1">
          {(["all", "active", "inactive"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold capitalize transition-colors ${
                statusFilter === status
                  ? "bg-[#191817] text-[#FAF7F1]"
                  : "text-[#5C544D] hover:text-[#191817]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#E66B50]/40 bg-[#E66B50]/12 px-4 py-3 text-[13.5px] font-medium text-[#A9351C]"
        >
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-[14px] text-[#5C544D]">
            No matching restaurants found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[#DFD5C5] bg-[#EDE5D8]/65 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C544D]">
                  <th className="px-5 py-3.5">Restaurant</th>
                  <th className="px-5 py-3.5">Owner &amp; Contact</th>
                  <th className="px-5 py-3.5">Authorized Emails</th>
                  <th className="px-5 py-3.5">Assets</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD5C5]">
                {filtered.map((rest) => {
                  const activeEmails = rest.restaurant_members.filter(
                    (m) => m.is_active
                  );
                  const isBusy = busyId === rest.id;

                  return (
                    <tr
                      key={rest.id}
                      className="transition-colors hover:bg-[#F5F0E7]/65"
                    >
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/restaurants/${rest.id}`}
                          className="font-display text-[15px] font-bold text-[#191817] hover:text-[#E66B50]"
                        >
                          {rest.name}
                        </Link>
                        <p className="mt-0.5 text-[12px] text-[#82786F]">
                          ID: {rest.restaurant_code}
                          {rest.location ? ` · ${rest.location}` : ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-[#191817]">
                          {rest.owner_name}
                        </p>
                        <p className="text-[12px] text-[#5C544D]">
                          {rest.contact_number || "No contact listed"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {activeEmails.length === 0 ? (
                          <span className="text-[12px] text-[#82786F]">
                            None assigned
                          </span>
                        ) : (
                          <div className="space-y-0.5">
                            {activeEmails.slice(0, 2).map((m) => (
                              <p
                                key={m.id}
                                className="max-w-[210px] truncate text-[12px] text-[#24211E]"
                              >
                                {m.authorized_email}
                              </p>
                            ))}
                            {activeEmails.length > 2 && (
                              <p className="text-[11px] font-semibold text-[#E66B50]">
                                +{activeEmails.length - 2} more
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#191817]">
                        {rest.restaurant_assets.length}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                            rest.status === "active"
                              ? "bg-[#191817] text-[#FAF7F1]"
                              : "bg-[#EDE5D8] text-[#5C544D]"
                          }`}
                        >
                          {rest.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/restaurants/${rest.id}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#191817] px-3 py-1.5 text-[12px] font-semibold text-[#FAF7F1] hover:bg-[#2E2A27]"
                          >
                            <span>Manage</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(rest)}
                            title={
                              rest.status === "active"
                                ? "Deactivate restaurant"
                                : "Activate restaurant"
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#191817] hover:bg-[#EDE5D8] disabled:opacity-50"
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(rest)}
                            title="Delete restaurant"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#B73E24] hover:bg-[#E66B50]/12 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
