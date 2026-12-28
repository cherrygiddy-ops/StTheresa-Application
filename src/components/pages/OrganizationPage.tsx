import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Church,
  MapPin,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";

import SubParishService from "@/services/SubParishService";
import MassCentreService from "@/services/MassCentreService";
import SmallChristianCommunityService from "@/services/SmallChristianCommunityService";

import useSubParishes from "@/hooks/organization/useSubParishes";
import queryKeys from "@/hooks/queryKeys";

export default function OrganizationPage() {
  const [subParishName, setSubParishName] = useState("");
  const [massCentreName, setMassCentreName] = useState("");
  const [communityName, setCommunityName] = useState("");

  const [selectedSubParish, setSelectedSubParish] = useState("");
  const [selectedMassCentre, setSelectedMassCentre] = useState("");

  const queryClient = useQueryClient();

  const {
    data: subParishes = [],
    isLoading: loadingSubParishes,
    isError: subParishesError,
    refetch: refetchSubParishes,
  } = useSubParishes();

  const {
    data: massCentres = [],
    isLoading: loadingMassCentres,
    isError: massCentresError,
    refetch: refetchMassCentres,
  } = useQuery({
    queryKey: queryKeys.organization.massCentres,
    queryFn: () => MassCentreService.getAll(),
  });

  const {
    data: communities = [],
    isLoading: loadingCommunities,
    isError: communitiesError,
    refetch: refetchCommunities,
  } = useQuery({
    queryKey: queryKeys.organization.sccs,
    queryFn: () => SmallChristianCommunityService.getAll(),
  });

  const activeSubParishes = subParishes.filter((item) => item.active);
  const activeMassCentres = massCentres.filter((item) => item.active);
  const activeCommunities = communities.filter((item) => item.active);

  const selectedSubParishMassCentres = activeMassCentres.filter(
    (item) => item.subParishId === selectedSubParish
  );

  const selectedMassCentreCommunities = activeCommunities.filter(
    (item) => item.massCentreId === selectedMassCentre
  );

  const invalidateOrganization = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.organization.subParishes,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.organization.massCentres,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.organization.sccs,
      }),
    ]);
  };

  const createSubParish = useMutation({
    mutationFn: () =>
      SubParishService.create({ name: subParishName.trim() }),
    onSuccess: async () => {
      toast.success("Sub-Parish created successfully.");
      setSubParishName("");
      await invalidateOrganization();
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Unable to create Sub-Parish."
      );
    },
  });

  const createMassCentre = useMutation({
    mutationFn: () =>
      MassCentreService.create({
        name: massCentreName.trim(),
        subParishId: selectedSubParish,
      }),
    onSuccess: async () => {
      toast.success("Mass Centre created successfully.");
      setMassCentreName("");
      setSelectedSubParish("");
      await invalidateOrganization();
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Unable to create Mass Centre."
      );
    },
  });

  const createCommunity = useMutation({
    mutationFn: () =>
      SmallChristianCommunityService.create({
        name: communityName.trim(),
        massCentreId: selectedMassCentre,
      }),
    onSuccess: async () => {
      toast.success("Small Christian Community created successfully.");
      setCommunityName("");
      setSelectedMassCentre("");
      await invalidateOrganization();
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

    const name = subParishName.trim();

    if (!name) {
      toast.error("Enter a Sub-Parish name.");
      return;
    }

    const existing = subParishes.find(
      (item) => item.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      toast.error(`"${existing.name}" already exists.`);
      return;
    }

    createSubParish.mutate();
  };

  const handleMassCentreSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = massCentreName.trim();

    if (!name || !selectedSubParish) {
      toast.error("Enter the Mass Centre name and select its Sub-Parish.");
      return;
    }

    const existing = massCentres.find(
      (item) =>
        item.subParishId === selectedSubParish &&
        item.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      toast.error(`"${existing.name}" already exists in this Sub-Parish.`);
      return;
    }

    createMassCentre.mutate();
  };

  const handleCommunitySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = communityName.trim();

    if (!name || !selectedMassCentre) {
      toast.error("Enter the SCC name and select its Mass Centre.");
      return;
    }

    const existing = communities.find(
      (item) =>
        item.massCentreId === selectedMassCentre &&
        item.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      toast.error(`"${existing.name}" already exists in this Mass Centre.`);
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
            Manage Sub-Parishes, Mass Centres and Small Christian Communities.
          </p>
        </div>
      </div>

      {/* Organization summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Sub-Parishes
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loadingSubParishes ? "..." : activeSubParishes.length}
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
                Total Mass Centres
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loadingMassCentres ? "..." : activeMassCentres.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-800">
              <MapPin size={24} />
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
                {loadingCommunities ? "..." : activeCommunities.length}
              </p>
            </div>
            <div className="rounded-xl bg-purple-100 p-3 text-purple-800">
              <Users size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Creation forms */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Create Sub-Parish */}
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
                placeholder="Enter Sub-Parish name"
                maxLength={150}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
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

        {/* Create Mass Centre */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <MapPin className="text-blue-800" size={22} />
            <h2 className="text-lg font-semibold text-slate-900">
              Create Mass Centre
            </h2>
          </div>

          <form onSubmit={handleMassCentreSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="massCentreSubParish"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Parent Sub-Parish
              </label>

              <select
                id="massCentreSubParish"
                value={selectedSubParish}
                onChange={(event) => setSelectedSubParish(event.target.value)}
                required
                disabled={loadingSubParishes || activeSubParishes.length === 0}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
              >
                <option value="">
                  {loadingSubParishes
                    ? "Loading Sub-Parishes..."
                    : activeSubParishes.length === 0
                      ? "Create a Sub-Parish first"
                      : "Select Sub-Parish"}
                </option>

                {activeSubParishes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="massCentreName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Mass Centre Name
              </label>

              <input
                id="massCentreName"
                type="text"
                value={massCentreName}
                onChange={(event) => setMassCentreName(event.target.value)}
                placeholder="Enter Mass Centre name"
                maxLength={150}
                required
                disabled={!selectedSubParish}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
              />
            </div>

            <button
              type="submit"
              disabled={
                createMassCentre.isPending ||
                !massCentreName.trim() ||
                !selectedSubParish
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {createMassCentre.isPending ? "Creating..." : "Create Mass Centre"}
            </button>
          </form>
        </div>

        {/* Create SCC */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="text-purple-800" size={22} />
            <h2 className="text-lg font-semibold text-slate-900">
              Create Small Christian Community
            </h2>
          </div>

          <form onSubmit={handleCommunitySubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="communityMassCentre"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Parent Mass Centre
              </label>

              <select
                id="communityMassCentre"
                value={selectedMassCentre}
                onChange={(event) => setSelectedMassCentre(event.target.value)}
                required
                disabled={loadingMassCentres || activeMassCentres.length === 0}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
              >
                <option value="">
                  {loadingMassCentres
                    ? "Loading Mass Centres..."
                    : activeMassCentres.length === 0
                      ? "Create a Mass Centre first"
                      : "Select Mass Centre"}
                </option>

                {activeMassCentres.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.subParishName}
                  </option>
                ))}
              </select>
            </div>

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
                placeholder="Enter SCC name"
                maxLength={150}
                required
                disabled={!selectedMassCentre}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
              />
            </div>

            <button
              type="submit"
              disabled={
                createCommunity.isPending ||
                !communityName.trim() ||
                !selectedMassCentre
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {createCommunity.isPending ? "Creating..." : "Create SCC"}
            </button>
          </form>
        </div>
      </div>

      {/* Registered Sub-Parishes */}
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
                    <th className="px-3 py-3">Mass Centres</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {subParishes.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-4 text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-3 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {massCentres.filter(
                          (centre) => centre.subParishId === item.id
                        ).length}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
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

      {/* Registered Mass Centres */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Registered Mass Centres
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Mass Centres and their parent Sub-Parishes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetchMassCentres()}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh Mass Centres"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="mt-5">
          {loadingMassCentres ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading Mass Centres...
            </p>
          ) : massCentresError ? (
            <p className="py-6 text-center text-sm text-red-600">
              Failed to load Mass Centres.
            </p>
          ) : massCentres.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No Mass Centres registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">Mass Centre</th>
                    <th className="px-3 py-3">Sub-Parish</th>
                    <th className="px-3 py-3">SCCs</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {massCentres.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-4 text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-3 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {item.subParishName}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {communities.filter(
                          (community) => community.massCentreId === item.id
                        ).length}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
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

      {/* Registered SCCs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Registered Small Christian Communities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Communities, Mass Centres and their parent Sub-Parishes.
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
                    <th className="px-3 py-3">Mass Centre</th>
                    <th className="px-3 py-3">Sub-Parish</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {communities.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-4 text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-3 py-4 font-medium text-slate-800">
                        {item.name}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {item.massCentreName}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {item.subParishName}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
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