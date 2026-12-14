import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Users } from "lucide-react";

import type { MemberRequest } from "@/entities/MemberRequest";
import type { MemberResponse } from "@/entities/MemberResponse";

import useMembers from "@/hooks/members/useMembers";
import useCreateMember from "@/hooks/members/useCreateMember";
import useUpdateMember from "@/hooks/members/useUpdateMember";
import useSubParishes from "@/hooks/organization/useSubParishes";
import useCommunities from "@/hooks/organization/useCommunities";

type SearchOption = {
  id: string;
  name: string;
};

type SearchableDropdownProps = {
  options: SearchOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
};

function SearchableDropdown({
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
}: SearchableDropdownProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const selectedName = options.find((item) => item.id === value)?.name ?? "";

  const filteredOptions = options.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative">
      <input
        type="text"
        required
        autoComplete="off"
        value={isOpen ? query : selectedName}
        disabled={disabled}
        placeholder={placeholder}
        onFocus={() => {
          setQuery("");
          setIsOpen(true);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          onChange("");
          setIsOpen(true);
        }}
        onBlur={() => {
          setTimeout(() => setIsOpen(false), 150);
        }}
        className="w-full rounded-lg border bg-white p-3 text-sm outline-none focus:border-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-100"
      />

      {isOpen && !disabled && (
        <div className="absolute z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(item.id);
                  setQuery("");
                  setIsOpen(false);
                }}
                className={`block w-full px-3 py-2.5 text-left text-sm hover:bg-emerald-50 ${
                  value === item.id
                    ? "bg-emerald-50 font-semibold text-emerald-800"
                    : "text-slate-700"
                }`}
              >
                {item.name}
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-sm text-slate-500">
              No matching options found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
const emptyForm = {
  nationalId: "",
  fullName: "",
  phoneNumber: "",
  subParishId: "",
  smallChristianCommunityId: "",
};

export default function MembersPage() {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const membersQuery = useMembers();
  const subParishesQuery = useSubParishes();
  const communitiesQuery = useCommunities(form.subParishId);

  const createMember = useCreateMember();
  const updateMember = useUpdateMember();

  const members = membersQuery.data ?? [];
  const subParishes = (subParishesQuery.data ?? []).filter(
    (item) => item.active
  );
  const communities = (communitiesQuery.data ?? []).filter(
    (item) => item.active
  );

  const filteredMembers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return members;

    return members.filter((member) =>
      [
        member.nationalId,
        member.fullName,
        member.phoneNumber,
        member.subParishName,
        member.smallChristianCommunityName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [members, search]);

  const isSaving = createMember.isPending || updateMember.isPending;

  const handleSubParishChange = (value: string) => {
    setForm((current) => ({
      ...current,
      subParishId: value,
      smallChristianCommunityId: "",
    }));
    setError("");
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!form.subParishId || !form.smallChristianCommunityId) {
      setError("Please search for and select both the Sub-Parish and SCC.");
      return;
    }

    const payload: MemberRequest = {
      nationalId: form.nationalId.trim().toUpperCase(),
      fullName: form.fullName.trim(),
      phoneNumber: form.phoneNumber.trim(),
      subParishId: form.subParishId,
      smallChristianCommunityId: form.smallChristianCommunityId,
    };

    try {
      if (editingId) {
        await updateMember.mutateAsync({
          id: editingId,
          data: payload,
        });
      } else {
        await createMember.mutateAsync(payload);
      }

      resetForm();
    } catch {
      // Mutation hooks display the API error through Sonner.
    }
  };

  const startEditing = (member: MemberResponse) => {
    setEditingId(member.id);
    setForm({
      nationalId: member.nationalId,
      fullName: member.fullName,
      phoneNumber: member.phoneNumber,
      subParishId: member.subParishId,
      smallChristianCommunityId: member.smallChristianCommunityId,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Parish Members</h1>
          <p className="mt-1 text-sm text-slate-500">
            Register and manage members using their National ID.
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {members.length} Registered Members
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-1">
          <h2 className="mb-5 flex items-center gap-2 font-bold text-slate-800">
            <Plus size={19} className="text-emerald-700" />
            {editingId ? "Edit Member" : "Register New Member"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                National ID *
              </label>
              <input
                required
                maxLength={50}
                value={form.nationalId}
                onChange={(e) =>
                  setForm({ ...form, nationalId: e.target.value })
                }
                placeholder="Enter National ID"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-emerald-600"
              />
              <p className="mt-1 text-xs text-slate-400">
                Each member must have a unique National ID.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Full Name *
              </label>
              <input
                required
                maxLength={200}
                value={form.fullName}
                onChange={(e) =>
                  setForm({ ...form, fullName: e.target.value })
                }
                placeholder="Member full name"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Phone Number *
              </label>
              <input
                required
                type="tel"
                maxLength={30}
                value={form.phoneNumber}
                onChange={(e) =>
                  setForm({ ...form, phoneNumber: e.target.value })
                }
                placeholder="07XXXXXXXX"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="border-t pt-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-800">
                Parish Location
              </p>

              <label className="mb-1.5 block text-sm font-medium">
                Sub-Parish *
              </label>
              <div className="mb-4">
                <SearchableDropdown
                  options={subParishes}
                  value={form.subParishId}
                  onChange={handleSubParishChange}
                  placeholder={
                    subParishesQuery.isLoading
                      ? "Loading Sub-Parishes..."
                      : "Search or select Sub-Parish"
                  }
                  disabled={subParishesQuery.isLoading}
                />
              </div>

              <label className="mb-1.5 block text-sm font-medium">
                Small Christian Community (SCC/SCM) *
              </label>
              <SearchableDropdown
                options={communities}
                value={form.smallChristianCommunityId}
                onChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    smallChristianCommunityId: value,
                  }))
                }
                placeholder={
                  !form.subParishId
                    ? "Select Sub-Parish first"
                    : communitiesQuery.isLoading
                      ? "Loading SCCs..."
                      : communities.length === 0
                        ? "No SCCs available"
                        : "Search or select SCC / SCM"
                }
                disabled={
                  !form.subParishId ||
                  communitiesQuery.isLoading ||
                  communities.length === 0
                }
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {subParishesQuery.isError && (
              <p className="text-sm text-red-600">
                Unable to load Sub-Parishes. Please refresh the page.
              </p>
            )}

            {communitiesQuery.isError && form.subParishId && (
              <p className="text-sm text-red-600">
                Unable to load SCCs for this Sub-Parish.
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 p-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={17} />
              {isSaving
                ? "Saving..."
                : editingId
                  ? "Update Member"
                  : "Save Member"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full rounded-lg border p-3 text-sm"
              >
                Cancel Editing
              </button>
            )}
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-800">Member Register</h2>
              <p className="mt-1 text-sm text-slate-500">
                Search by National ID, name, phone or community.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border px-3">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-36 py-2 text-sm outline-none"
              />
            </div>
          </div>

          {membersQuery.isLoading ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Loading members...
            </p>
          ) : membersQuery.isError ? (
            <p className="py-10 text-center text-sm text-red-600">
              Unable to load members. Check that the backend is running.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                      <Users size={19} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {member.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        National ID: {member.nationalId}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {member.phoneNumber}
                      </p>
                      <p className="mt-1 text-xs text-emerald-700">
                        {member.subParishName} Â· {member.smallChristianCommunityName}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEditing(member)}
                    className="rounded-lg border p-2 text-slate-600 hover:bg-slate-50"
                    title="Edit member"
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              ))}

              {filteredMembers.length === 0 && (
                <p className="py-10 text-center text-sm text-slate-500">
                  No members found.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}