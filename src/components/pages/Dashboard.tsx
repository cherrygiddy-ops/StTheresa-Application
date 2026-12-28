import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Church,
  CreditCard,
  HandCoins,
  HeartHandshake,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";

import MemberService from "@/services/MemberService";
import SubParishService from "@/services/SubParishService";
import MassCentreService from "@/services/MassCentreService";
import SmallChristianCommunityService from "@/services/SmallChristianCommunityService";
import MemberFinancialRecordService from "@/services/MemberFinancialRecordService";
import queryKeys from "@/hooks/queryKeys";

import type { ContributionType } from "@/entities/MemberFinancialRecordRequest";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 2,
  }).format(amount);

const contributionLabels: Record<ContributionType, string> = {
  TEN_PERCENT: "10% Contribution",
  SELF_RELIANCE: "Self-Reliance",
};

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function Dashboard() {
  const membersQuery = useQuery({
    queryKey: queryKeys.members.all,
    queryFn: () => MemberService.getAll(),
  });

  const subParishesQuery = useQuery({
    queryKey: queryKeys.organization.subParishes,
    queryFn: () => SubParishService.getAll(),
  });

  const massCentresQuery = useQuery({
    queryKey: queryKeys.organization.massCentres,
    queryFn: () => MassCentreService.getAll(),
  });

  const communitiesQuery = useQuery({
    queryKey: queryKeys.organization.sccs,
    queryFn: () => SmallChristianCommunityService.getAll(),
  });

  const contributionsQuery = useQuery({
    queryKey: queryKeys.finance.all,
    queryFn: () => MemberFinancialRecordService.getAll(),
  });

  const members = membersQuery.data ?? [];
  const subParishes = subParishesQuery.data ?? [];
  const massCentres = massCentresQuery.data ?? [];
  const communities = communitiesQuery.data ?? [];
  const contributions = contributionsQuery.data ?? [];

  const activeMembers = members;
  const activeSubParishes = subParishes.filter((item) => item.active);
  const activeMassCentres = massCentres.filter((item) => item.active);
  const activeCommunities = communities.filter((item) => item.active);

  const totalContributions = contributions.reduce(
    (total, record) => total + Number(record.amount || 0),
    0
  );

  const tenPercentTotal = contributions
    .filter((record) => record.contributionType === "TEN_PERCENT")
    .reduce((total, record) => total + Number(record.amount || 0), 0);

  const selfRelianceTotal = contributions
    .filter((record) => record.contributionType === "SELF_RELIANCE")
    .reduce((total, record) => total + Number(record.amount || 0), 0);

  const recentContributions = [...contributions]
    .sort(
      (a, b) =>
        new Date(b.paymentDate).getTime() -
        new Date(a.paymentDate).getTime()
    )
    .slice(0, 8);

  const membershipBySubParish = activeSubParishes
    .map((subParish) => ({
      name: subParish.name,
      count: activeMembers.filter(
        (member) => member.subParishId === subParish.id
      ).length,
    }))
    .sort((a, b) => b.count - a.count);

  const highestMembership = Math.max(
    1,
    ...membershipBySubParish.map((item) => item.count)
  );

  const isLoading =
    membersQuery.isLoading ||
    subParishesQuery.isLoading ||
    massCentresQuery.isLoading ||
    communitiesQuery.isLoading ||
    contributionsQuery.isLoading;

  const hasError =
    membersQuery.isError ||
    subParishesQuery.isError ||
    massCentresQuery.isError ||
    communitiesQuery.isError ||
    contributionsQuery.isError;

  const stats = [
    {
      title: "Registered Members",
      value: activeMembers.length.toLocaleString("en-KE"),
      note: "Registered parish members",
      icon: Users,
    },
    {
      title: "Sub-Parishes",
      value: activeSubParishes.length.toLocaleString("en-KE"),
      note: "Active sub-parishes",
      icon: Church,
    },
    {
      title: "Mass Centres",
      value: activeMassCentres.length.toLocaleString("en-KE"),
      note: "Active Mass Centres",
      icon: MapPin,
    },
    {
      title: "Small Christian Communities",
      value: activeCommunities.length.toLocaleString("en-KE"),
      note: "Active SCCs",
      icon: Users,
    },
    {
      title: "Total Contributions",
      value: currency(totalContributions),
      note: `${contributions.length} recorded transactions`,
      icon: Wallet,
    },
    {
      title: "10% Contributions",
      value: currency(tenPercentTotal),
      note: "Total recorded 10% contributions",
      icon: HandCoins,
    },
    {
      title: "Self-Reliance Contributions",
      value: currency(selfRelianceTotal),
      note: "Total recorded self-reliance contributions",
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString("en-KE", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Parish Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back. Here is an overview of your parish.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
          <Church size={17} />
          St Theresa Catholic Parish
        </div>
      </div>

      {hasError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Some dashboard information could not be loaded. Please check your
          connection and try again.
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">{stat.title}</p>

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-5 break-words text-2xl font-bold text-slate-900">
                {isLoading ? "Loading..." : stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">{stat.note}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                Recent Contributions
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest recorded financial contributions
              </p>
            </div>

            <CreditCard className="text-emerald-700" size={22} />
          </div>

          {contributionsQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading contributions...
            </p>
          ) : contributionsQuery.isError ? (
            <p className="py-8 text-center text-sm text-red-600">
              Unable to load contribution records.
            </p>
          ) : recentContributions.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No contribution records found.
            </p>
          ) : (
            <div className="space-y-4">
              {recentContributions.map((record) => (
                <div
                  key={record.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {record.memberName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {contributionLabels[record.contributionType]} ·{" "}
                      {record.paymentMethod.replace(/_/g, " ")}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(record.paymentDate)}
                    </p>
                  </div>

                  <p className="whitespace-nowrap text-sm font-semibold text-emerald-700">
                    {currency(Number(record.amount))}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-3">
            <MapPin className="text-emerald-700" size={22} />

            <div>
              <h2 className="font-bold text-slate-900">
                Membership Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Registered members by Sub-Parish
              </p>
            </div>
          </div>

          {membersQuery.isLoading || subParishesQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading membership...
            </p>
          ) : membersQuery.isError || subParishesQuery.isError ? (
            <p className="py-8 text-center text-sm text-red-600">
              Unable to load membership distribution.
            </p>
          ) : membershipBySubParish.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No Sub-Parish membership data available.
            </p>
          ) : (
            <div className="space-y-5">
              {membershipBySubParish.map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium text-slate-700">
                      {item.name}
                    </p>

                    <span className="text-sm font-semibold text-slate-900">
                      {item.count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{
                        width: `${(item.count / highestMembership) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="rounded-2xl bg-emerald-950 p-6 text-white">
        <div className="flex items-center gap-3">
          <CalendarDays className="text-emerald-300" size={25} />

          <div>
            <h2 className="font-semibold">Live Parish Overview</h2>
            <p className="mt-1 text-sm text-emerald-100/70">
              Dashboard figures are calculated from parish membership,
              organization and financial records. Contributions represent
              recorded transactions, not expenses or account balances.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}