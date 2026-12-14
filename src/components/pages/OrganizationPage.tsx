import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Church, Plus, RefreshCw, Users } from "lucide-react";

import SubParishService from "@/services/SubParishService";
import SmallChristianCommunityService from "@/services/SmallChristianCommunityService";
import useSubParishes from "@/hooks/organization/useSubParishes";
import queryKeys from "@/hooks/queryKeys";

export default function OrganizationPage() {
  const [subParishName, setSubParishName] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [selectedSubParish, setSelectedSubParish] = useState("");
  const [subParishSearch, setSubParishSearch] = useState("");
  const [showSubParishOptions, setShowSubParishOptions] = useState(false);

  const queryClient = useQueryClient();

  const {
    data: subParishes = [],
    isLoading: loadingSubParishes,
    isError: subParishesError,
    refetch: refetchSubParishes,
  } = useSubParishes();

  const {
    data: communities = [],
    isLoading: loadingCommunities,
    isError: communitiesError,
    refetch: refetchCommunities,
  } = useQuery({
    queryKey: queryKeys.organization.sccs,
    queryFn: () => SmallChristianCommunityService.getAll(),
  });

  const createSubParish = useMutation({
    mutationFn: () =>
      SubParishService.create({ name: subParishName.trim() }),
    onSuccess: async () => {
      toast.success("Sub-Parish created successfully.");
      setSubParishName("");
      await queryClient.invalidateQueries({
        queryKey: queryKeys.organization.subParishes,
      });
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
        "Unable to create Sub-Parish."
      );
    },
  });

  const createCommunity = useMutation({
    mutationFn: () =>
      SmallChristianCommunityService.create({
        name: communityName.trim(),
        subParishId: selectedSubParish,
      }),
    onSuccess: async () => {
      toast.success("Small Christian Community created successfully.");
      setCommunityName("");
      setSelectedSubParish("");
      setSubParishSearch("");
      await queryClient.invalidateQueries({
        queryKey: queryKeys.organization.sccs,
      });
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
        "Unable to create Small Christian Community."
      );
    },
  });

  const handleSubParishSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!subParishName.trim()) {
      toast.error("Enter a Sub-Parish name.");
      return;
    }

    const existingSubParish = subParishes.find(
      (item) => item.name.trim().toLowerCase() === subParishName.trim().toLowerCase()
    );

    if (existingSubParish) {
      toast.error(`"${existingSubParish.name}" already exists.`);
      return;
    }

    createSubParish.mutate();
  };

  const handleCommunitySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!communityName.trim() || !selectedSubParish) {
      toast.error("Enter the SCC name and select its Sub-Parish.");
      return;
    }

    const existingCommunity = communities.find(
      (item) =>
        item.subParishId === selectedSubParish &&
        item.name.trim().toLowerCase() === communityName.trim().toLowerCase()
    );

    if (existingCommunity) {
      toast.error(`"${existingCommunity.name}" already exists in this Sub-Parish.`);
      return;
    }

    createCommunity.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
          <Church size={25} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Parish Structure
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage Sub-Parishes and Small Christian Communities.
          </p>
        </div>
      </div>

      {/* Organization summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Sub-Parishes
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loadingSubParishes ? "..." : subParishes.length}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
              <Church size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Small Christian Communities
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loadingCommunities ? "..." : communities.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-800">
              <Users size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Creation forms */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Sub-Parish form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Church className="text-emerald-800" size={22} />
            <h2 className="text-lg font-semibold text-slate-900">
              Create Sub-Parish
            </h2>
          </div>

          <form onSubmit={handleSubParishSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="subParishName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Sub-Parish Name
              </label>
              <input
                id="subParishName"
                type="text"
                value={subParishName}
                onChange={(event) => setSubParishName(event.target.value)}
                placeholder="Type to search or enter a new Sub-Parish"
                maxLength={150}
                required
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />

              {subParishName.trim() && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2">
                  {subParishes.filter((item) =>
                    item.name.toLowerCase().includes(subParishName.trim().toLowerCase())
                  ).length > 0 ? (
                    <>
                      <p className="px-2 py-1 text-xs font-medium text-slate-500">
                        Existing Sub-Parishes
                      </p>
                      {subParishes
                        .filter((item) =>
                          item.name.toLowerCase().includes(subParishName.trim().toLowerCase())
                        )
                        .map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSubParishName(item.name)}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-emerald-50"
                          >
                            {item.name}
                          </button>
                        ))}
                    </>
                  ) : (
                    <p className="px-3 py-2 text-sm text-emerald-700">
                      No matching Sub-Parish found. You can create this new name.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={createSubParish.isPending || !subParishName.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {createSubParish.isPending ? "Creating..." : "Create Sub-Parish"}
            </button>
          </form>
        </div>

        {/* SCC form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="text-emerald-800" size={22} />
            <h2 className="text-lg font-semibold text-slate-900">
              Create Small Christian Community
            </h2>
          </div>

          <form onSubmit={handleCommunitySubmit} className="mt-5 space-y-4">
            {/* Select Parent Sub-Parish first */}
            <div>
              <label
                htmlFor="communitySubParish"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Parent Sub-Parish
              </label>

              <div className="relative">
                <input
                  id="communitySubParish"
                  type="text"
                  autoComplete="off"
                  value={
                    showSubParishOptions
                      ? subParishSearch
                      : subParishes.find(
                          (item) => item.id === selectedSubParish
                        )?.name ?? ""
                  }
                  onFocus={() => {
                    setSubParishSearch("");
                    setShowSubParishOptions(true);
                  }}
                  onChange={(event) => {
                    setSubParishSearch(event.target.value);
                    setSelectedSubParish("");
                    setCommunityName("");
                    setShowSubParishOptions(true);
                  }}
                  onBlur={() => {
                    setTimeout(() => setShowSubParishOptions(false), 150);
                  }}
                  placeholder={
                    loadingSubParishes
                      ? "Loading Sub-Parishes..."
                      : subParishes.length === 0
                        ? "Create a Sub-Parish first"
                        : "Search or select Sub-Parish"
                  }
                  required
                  disabled={loadingSubParishes || subParishes.length === 0}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                />

                {showSubParishOptions && (
                  <div className="absolute z-30 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                    {subParishes
                      .filter((item) =>
                        item.name
                          .toLowerCase()
                          .includes(subParishSearch.trim().toLowerCase())
                      )
                      .map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setSelectedSubParish(item.id);
                            setCommunityName("");
                            setSubParishSearch("");
                            setShowSubParishOptions(false);
                          }}
                          className="block w-full px-4 py-3 text-left text-sm text-slate-700 hover:bg-emerald-50"
                        >
                          {item.name}
                        </button>
                      ))}

                    {subParishes.filter((item) =>
                      item.name
                        .toLowerCase()
                        .includes(subParishSearch.trim().toLowerCase())
                    ).length === 0 && (
                      <p className="px-4 py-3 text-sm text-slate-500">
                        No matching Sub-Parish found.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Search or create SCC under the selected Sub-Parish */}
            <div>
              <label
                htmlFor="communityName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                SCC Name
              </label>

              <input
                id="communityName"
                type="text"
                value={communityName}
                onChange={(event) => setCommunityName(event.target.value)}
                placeholder={
                  selectedSubParish
                    ? "Search or enter a new SCC name"
                    : "Select a Parent Sub-Parish first"
                }
                maxLength={150}
                required
                disabled={!selectedSubParish}
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
              />

              {selectedSubParish && communityName.trim() && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2">
                  {communities.filter(
                    (item) =>
                      item.subParishId === selectedSubParish &&
                      item.name.toLowerCase().includes(
                        communityName.trim().toLowerCase()
                      )
                  ).length > 0 ? (
                    <>
                      <p className="px-2 py-1 text-xs font-medium text-slate-500">
                        Existing SCCs in this Sub-Parish
                      </p>

                      {communities
                        .filter(
                          (item) =>
                            item.subParishId === selectedSubParish &&
                            item.name.toLowerCase().includes(
                              communityName.trim().toLowerCase()
                            )
                        )
                        .map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setCommunityName(item.name)}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-emerald-50"
                          >
                            {item.name}
                          </button>
                        ))}
                    </>
                  ) : (
                    <p className="px-3 py-2 text-sm text-emerald-700">
                      No matching SCC found in this Sub-Parish. You can create this new name.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={
                createCommunity.isPending ||
                !communityName.trim() ||
                !selectedSubParish
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {createCommunity.isPending ? "Creating..." : "Create SCC"}
            </button>
          </form>
        </div>
      </div>

      {/* Sub-Parish list */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Registered Sub-Parishes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Sub-Parishes recorded in the system.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetchSubParishes()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh Sub-Parishes"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="mt-5">
          {loadingSubParishes ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading Sub-Parishes...
            </p>
          ) : subParishesError ? (
            <p className="py-6 text-center text-sm text-red-600">
              Failed to load Sub-Parishes.
            </p>
          ) : subParishes.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No Sub-Parishes registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">Sub-Parish Name</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {subParishes.map((item, index) => (
                    <tr key={item.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-4 text-slate-500">{index + 1}</td>
                      <td className="px-3 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>
                      <td className="px-3 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* SCC list */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Registered Small Christian Communities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Communities and their parent Sub-Parishes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetchCommunities()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh SCCs"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="mt-5">
          {loadingCommunities ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading communities...
            </p>
          ) : communitiesError ? (
            <p className="py-6 text-center text-sm text-red-600">
              Failed to load communities.
            </p>
          ) : communities.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No Small Christian Communities registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">SCC Name</th>
                    <th className="px-3 py-3">Sub-Parish</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {communities.map((item, index) => (
                    <tr key={item.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-4 text-slate-500">{index + 1}</td>
                      <td className="px-3 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>
                      <td className="px-3 py-4 text-slate-600">
                        {item.subParishName}
                      </td>
                      <td className="px-3 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {item.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}