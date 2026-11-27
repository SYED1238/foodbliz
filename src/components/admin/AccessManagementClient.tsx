"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Search, Trash2 } from "lucide-react";
import type {
  RestaurantMemberRow,
  RestaurantRow,
} from "@/lib/supabase/database.types";

export function AccessManagementClient({
  initialMembers,
  restaurants,
}: {
  initialMembers: RestaurantMemberRow[];
  restaurants: Pick<RestaurantRow, "id" | "name" | "restaurant_code" | "status">[];
}) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [restaurantId, setRestaurantId] = useState(restaurants[0]?.id || "");
  const [email, setEmail] = useState("");
  const [memberName, setMemberName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const restMap = useMemo(() => {
    const map = new Map<
      string,
      Pick<RestaurantRow, "id" | "name" | "restaurant_code" | "status">
    >();
    for (const r of restaurants) map.set(r.id, r);
    return map;
  }, [restaurants]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => {
      const rest = restMap.get(m.restaurant_id);
      return (
        m.authorized_email.toLowerCase().includes(q) ||
        (m.member_name ?? "").toLowerCase().includes(q) ||
        (rest?.name ?? "").toLowerCase().includes(q) ||
        (rest?.restaurant_code ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, search, restMap]);

  const handleAuthorize = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          authorized_email: email,
          member_name: memberName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authorization failed.");
      setMembers((prev) => [data.member, ...prev]);
      setEmail("");
      setMemberName("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not authorize email.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (member: RestaurantMemberRow) => {
    const res = await fetch(`/api/admin/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !member.is_active }),
    });
    const data = await res.json();
    if (res.ok) {
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? data.member : m))
      );
      router.refresh();
    }
  };

  const handleDelete = async (member: RestaurantMemberRow) => {
    if (!window.confirm(`Remove ${member.authorized_email}?`)) return;
    const res = await fetch(`/api/admin/members/${member.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E66B50]">
          ACCESS CONTROL
        </p>
        <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817]">
          Access Management
        </h1>
        <p className="mt-1 text-[14px] text-[#5C544D]">
          Grant, revoke, or audit which Google email accounts can sign in to
          each restaurant&apos;s private client portal.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Authorize Form */}
        <form
          onSubmit={handleAuthorize}
          className="space-y-4 rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 lg:col-span-4"
        >
          <h2 className="font-display text-[18px] font-extrabold text-[#191817]">
            Authorize Google Account
          </h2>

          <div>
            <label
              htmlFor="access-restaurant"
              className="block text-[12px] font-semibold text-[#191817]"
            >
              Restaurant *
            </label>
            <select
              id="access-restaurant"
              value={restaurantId}
              onChange={(e) => setRestaurantId(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[13.5px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.restaurant_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="access-email"
              className="block text-[12px] font-semibold text-[#191817]"
            >
              Google Email *
            </label>
            <input
              id="access-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@gmail.com"
              className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="access-name"
              className="block text-[12px] font-semibold text-[#191817]"
            >
              Contact Name (Optional)
            </label>
            <input
              id="access-name"
              type="text"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Owner or team member"
              className="mt-1 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#E66B50]/12 px-3.5 py-2 text-[12.5px] font-medium text-[#A9351C]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || restaurants.length === 0}
            className="w-full cursor-pointer rounded-full bg-[#E66B50] px-5 py-2.5 text-[13.5px] font-semibold text-[#FAF7F1] hover:bg-[#D4583D] disabled:opacity-50"
          >
            {busy ? "Saving..." : "Authorize Account"}
          </button>
        </form>

        {/* Table */}
        <div className="space-y-4 lg:col-span-8">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#82786F]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search authorized emails or restaurants..."
              className="w-full rounded-full border border-[#DFD5C5] bg-[#FAF7F1] py-2.5 pr-4 pl-10 text-[13.5px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div className="overflow-hidden rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1]">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-[14px] text-[#5C544D]">
                No authorized emails found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#DFD5C5] bg-[#EDE5D8]/65 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C544D]">
                      <th className="px-5 py-3.5">Google Email</th>
                      <th className="px-5 py-3.5">Restaurant</th>
                      <th className="px-5 py-3.5">Link Status</th>
                      <th className="px-5 py-3.5">Access</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFD5C5]">
                    {filtered.map((m) => {
                      const rest = restMap.get(m.restaurant_id);
                      return (
                        <tr
                          key={m.id}
                          className="transition-colors hover:bg-[#F5F0E7]/65"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <KeyRound className="h-3.5 w-3.5 text-[#E66B50]" />
                              <span className="font-semibold text-[#191817]">
                                {m.authorized_email}
                              </span>
                            </div>
                            {m.member_name && (
                              <p className="text-[12px] text-[#5C544D]">
                                {m.member_name}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            {rest ? (
                              <Link
                                href={`/admin/restaurants/${rest.id}`}
                                className="font-semibold text-[#191817] hover:text-[#E66B50]"
                              >
                                {rest.name}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </td>

                          <td className="px-5 py-4 text-[12px] text-[#5C544D]">
                            {m.user_id ? "Linked" : "Pending sign-in"}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                m.is_active && rest?.status === "active"
                                  ? "bg-[#191817] text-[#FAF7F1]"
                                  : "bg-[#E66B50]/15 text-[#A9351C]"
                              }`}
                            >
                              {!m.is_active
                                ? "Revoked"
                                : rest?.status === "inactive"
                                  ? "Restaurant Inactive"
                                  : "Active"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggle(m)}
                                className="cursor-pointer rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-3 py-1 text-[12px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
                              >
                                {m.is_active ? "Revoke" : "Restore"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(m)}
                                aria-label={`Delete ${m.authorized_email}`}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C5] bg-[#F5F0E7] text-[#B73E24] hover:bg-[#E66B50]/12"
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
      </div>
    </div>
  );
}
