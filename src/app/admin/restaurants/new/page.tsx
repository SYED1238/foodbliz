"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X } from "lucide-react";
import { isValidEmail, normalizeEmail } from "@/lib/portal/constants";

export default function AddRestaurantPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [restaurantCode, setRestaurantCode] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [notes, setNotes] = useState("");

  const [emailInput, setEmailInput] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestCode = (restName: string) => {
    if (restaurantCode.trim()) return;
    const slug = restName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24);
    if (slug) setRestaurantCode(slug);
  };

  const handleAddEmail = () => {
    const normalized = normalizeEmail(emailInput);
    if (!normalized) return;
    if (!isValidEmail(normalized)) {
      setError(`Invalid email format: ${normalized}`);
      return;
    }
    if (!emails.includes(normalized)) {
      setEmails((prev) => [...prev, normalized]);
    }
    setEmailInput("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let finalEmails = [...emails];
    const pendingEmail = normalizeEmail(emailInput);
    if (pendingEmail) {
      if (!isValidEmail(pendingEmail)) {
        setError(`Invalid email format: ${pendingEmail}`);
        return;
      }
      if (!finalEmails.includes(pendingEmail)) {
        finalEmails = [...finalEmails, pendingEmail];
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/restaurants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          restaurant_code: restaurantCode,
          owner_name: ownerName,
          contact_number: contactNumber,
          location,
          status,
          notes,
          authorized_emails: finalEmails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create restaurant.");
      }

      router.push(`/admin/restaurants/${data.restaurant.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create restaurant."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/restaurants"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5C544D] hover:text-[#E66B50]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Restaurants</span>
        </Link>
        <h1 className="mt-2 font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#191817]">
          Add Restaurant Client
        </h1>
        <p className="mt-1 text-[14px] text-[#5C544D]">
          Create a dedicated restaurant record and authorize Google email
          accounts for their private asset portal.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[28px] border border-[#DFD5C5] bg-[#FAF7F1] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="rest-name"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Restaurant Name *
            </label>
            <input
              id="rest-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => suggestCode(name)}
              placeholder="e.g. Savera Paradise"
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="rest-code"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Restaurant ID *
            </label>
            <input
              id="rest-code"
              type="text"
              required
              value={restaurantCode}
              onChange={(e) => setRestaurantCode(e.target.value.toUpperCase())}
              placeholder="e.g. SAVERAR22"
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] uppercase tracking-wider text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="owner-name"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Owner Name *
            </label>
            <input
              id="owner-name"
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Owner full name"
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-number"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Contact Number
            </label>
            <input
              id="contact-number"
              type="text"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="+91 ..."
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Area"
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-[12.5px] font-semibold text-[#191817]"
            >
              Account Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value === "inactive" ? "inactive" : "active")
              }
              className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Authorized Google Emails */}
        <div>
          <label
            htmlFor="authorized-email-input"
            className="block text-[12.5px] font-semibold text-[#191817]"
          >
            Authorized Google Email(s)
          </label>
          <p className="mt-0.5 text-[12px] text-[#5C544D]">
            Add one or more Google accounts allowed to sign in to this
            restaurant&apos;s private client portal.
          </p>

          <div className="mt-2 flex gap-2">
            <input
              id="authorized-email-input"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddEmail();
                }
              }}
              placeholder="owner@gmail.com"
              className="flex-1 rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddEmail}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[#191817] px-4 py-2.5 text-[13px] font-semibold text-[#FAF7F1] hover:bg-[#2E2A27]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Email</span>
            </button>
          </div>

          {emails.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {emails.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD5C5] bg-[#EDE5D8] px-3 py-1 text-[12.5px] font-medium text-[#191817]"
                >
                  <span>{email}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEmails((prev) => prev.filter((item) => item !== email))
                    }
                    aria-label={`Remove ${email}`}
                    className="cursor-pointer rounded-full p-0.5 hover:bg-[#191817]/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="rest-notes"
            className="block text-[12.5px] font-semibold text-[#191817]"
          >
            Notes
          </label>
          <textarea
            id="rest-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional delivery or project handoff notes..."
            className="mt-1.5 w-full rounded-2xl border border-[#DFD5C5] bg-[#F5F0E7] px-4 py-2.5 text-[14px] text-[#191817] focus:border-[#E66B50] focus:outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-[#E66B50]/12 px-4 py-2.5 text-[13px] font-medium text-[#A9351C]"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-[#DFD5C5] pt-5">
          <Link
            href="/admin/restaurants"
            className="rounded-full border border-[#DFD5C5] bg-[#F5F0E7] px-5 py-2.5 text-[13.5px] font-semibold text-[#191817] hover:bg-[#EDE5D8]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer rounded-full bg-[#E66B50] px-6 py-2.5 text-[14px] font-semibold text-[#FAF7F1] transition-colors hover:bg-[#D4583D] disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Restaurant"}
          </button>
        </div>
      </form>
    </div>
  );
}
