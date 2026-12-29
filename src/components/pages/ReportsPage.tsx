
import { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Printer,
  TrendingUp,
  Wallet,
  RefreshCw,
  Filter,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import useMembers from "@/hooks/members/useMembers";
import MemberFinancialRecordService from "@/services/MemberFinancialRecordService";
import SubParishService from "@/services/SubParishService";
import MassCentreService from "@/services/MassCentreService";
import SmallChristianCommunityService from "@/services/SmallChristianCommunityService";
import queryKeys from "@/hooks/queryKeys";

import type { ContributionType } from "@/entities/MemberFinancialRecordRequest";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const contributionLabels: Record<ContributionType, string> = {
  TEN_PERCENT: "10% Contribution",
  SELF_RELIANCE: "Self Reliance",
};

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

type PdfGroupRow = {
  content: string;
  colSpan: number;
  styles: {
    fontStyle: "bold";
    fillColor: [number, number, number];
    textColor: [number, number, number];
  };
};

export default function ReportsPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [selectedSubParishId, setSelectedSubParishId] = useState("");
  const [selectedMassCentreId, setSelectedMassCentreId] = useState("");
  const [selectedSccId, setSelectedSccId] = useState("");

  const today = new Date();

  const currentMonthStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  const defaultStartDate = formatDate(currentMonthStart);
  const defaultEndDate = formatDate(today);

  const isCustomPeriod = Boolean(startDate || endDate);

  const effectiveStartDate = isCustomPeriod
    ? startDate
    : defaultStartDate;

  const effectiveEndDate = isCustomPeriod
    ? endDate
    : defaultEndDate;

  const reportMonth = today.toLocaleDateString("en-KE", {
    month: "long",
    year: "numeric",
  }).toUpperCase();

  const reportTitle = isCustomPeriod
    ? "CUSTOM PERIOD FINANCIAL REPORT"
    : `${reportMonth} FINANCIAL REPORT`;

  const reportingPeriod = isCustomPeriod
    ? `${startDate || "Earliest transaction"} to ${
        endDate || "Latest transaction"
      }`
    : `${defaultStartDate} to ${defaultEndDate}`;

  const {
    data: records = [],
    isLoading: loadingRecords,
    isError: recordsError,
    refetch: refetchRecords,
  } = useQuery({
    queryKey: queryKeys.finance.all,
    queryFn: () => MemberFinancialRecordService.getAll(),
  });

  const {
    data: members = [],
    isLoading: loadingMembers,
    isError: membersError,
    refetch: refetchMembers,
  } = useMembers();

  const {
    data: subParishes = [],
    isLoading: loadingSubParishes,
    isError: subParishesError,
    refetch: refetchSubParishes,
  } = useQuery({
    queryKey: queryKeys.organization.subParishes,
    queryFn: () => SubParishService.getAll(),
  });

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

  const memberMap = useMemo(
    () => new Map(members.map((member) => [member.id, member])),
    [members]
  );

  // Cascading dropdown options.
  const availableMassCentres = useMemo(
    () =>
      massCentres.filter(
        (centre) =>
          centre.active &&
          (!selectedSubParishId ||
            centre.subParishId === selectedSubParishId)
      ),
    [massCentres, selectedSubParishId]
  );

  const availableCommunities = useMemo(
    () =>
      communities.filter(
        (community) =>
          community.active &&
          (!selectedMassCentreId ||
            community.massCentreId === selectedMassCentreId)
      ),
    [communities, selectedMassCentreId]
  );

  const selectedSubParish = subParishes.find(
    (item) => item.id === selectedSubParishId
  );

  const selectedMassCentre = massCentres.find(
    (item) => item.id === selectedMassCentreId
  );

  const selectedCommunity = communities.find(
    (item) => item.id === selectedSccId
  );

  const reportScope = [
    selectedSubParish?.name,
    selectedMassCentre?.name,
    selectedCommunity?.name,
  ]
    .filter(Boolean)
    .join(" / ") || "Entire Parish";

  // Filter transactions by the reporting period and hierarchy.
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (
        effectiveStartDate &&
        record.paymentDate < effectiveStartDate
      ) {
        return false;
      }

      if (
        effectiveEndDate &&
        record.paymentDate > effectiveEndDate
      ) {
        return false;
      }

      const member = memberMap.get(record.memberId);

      if (
        selectedSubParishId &&
        member?.subParishId !== selectedSubParishId
      ) {
        return false;
      }

      if (
        selectedMassCentreId &&
        member?.massCentreId !== selectedMassCentreId
      ) {
        return false;
      }

      if (
        selectedSccId &&
        member?.smallChristianCommunityId !== selectedSccId
      ) {
        return false;
      }

      return true;
    });
  }, [
    records,
    effectiveStartDate,
    effectiveEndDate,
    selectedSubParishId,
    selectedMassCentreId,
    selectedSccId,
    memberMap,
  ]);

  const totalTenPercent = filteredRecords
    .filter((record) => record.contributionType === "TEN_PERCENT")
    .reduce((sum, record) => sum + Number(record.amount), 0);

  const totalSelfReliance = filteredRecords
    .filter((record) => record.contributionType === "SELF_RELIANCE")
    .reduce((sum, record) => sum + Number(record.amount), 0);

  const grandTotal = totalTenPercent + totalSelfReliance;

  // Financial summary grouped by Sub-Parish.
  const subParishTotals = useMemo(() => {
    const totals: Record<
      string,
      {
        tenPercent: number;
        selfReliance: number;
        total: number;
      }
    > = {};

    filteredRecords.forEach((record) => {
      const member = memberMap.get(record.memberId);
      const name = member?.subParishName || "Unknown Sub-Parish";

      if (!totals[name]) {
        totals[name] = {
          tenPercent: 0,
          selfReliance: 0,
          total: 0,
        };
      }

      const amount = Number(record.amount);

      if (record.contributionType === "TEN_PERCENT") {
        totals[name].tenPercent += amount;
      } else if (record.contributionType === "SELF_RELIANCE") {
        totals[name].selfReliance += amount;
      }

      totals[name].total += amount;
    });

    return Object.entries(totals).sort((a, b) =>
      a[0].localeCompare(b[0])
    );
  }, [filteredRecords, memberMap]);

  const sortedRecords = useMemo(
    () =>
      [...filteredRecords].sort((a, b) =>
        b.paymentDate.localeCompare(a.paymentDate)
      ),
    [filteredRecords]
  );

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");
    setSelectedSubParishId("");
    setSelectedMassCentreId("");
    setSelectedSccId("");
  };

  const handleDownloadPdf = () => {
    if (filteredRecords.length === 0) return;

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setProperties({
      title: `St Theresa Catholic Parish - ${reportTitle}`,
      subject: "Member contributions by Sub-Parish, Mass Centre and SCC",
      author: "St Theresa Catholic Parish",
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);

    doc.text(
      "ST THERESA OF THE CHILD JESUS ROMAN CATHOLIC CHURCH",
      pageWidth / 2,
      17,
      { align: "center" }
    );

    doc.setFontSize(14);
    doc.text(reportTitle, pageWidth / 2, 25, {
      align: "center",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text(`Report Scope: ${reportScope}`, 14, 32);
    doc.text(`Reporting Period: ${reportingPeriod}`, 14, 39);
    doc.text(`Transactions: ${filteredRecords.length}`, 14, 46);

    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-KE")}`,
      pageWidth - 14,
      32,
      { align: "right" }
    );

    // Financial summary.
    autoTable(doc, {
      startY: 51,
      head: [[
        "10% Contributions",
        "Self Reliance",
        "Grand Total",
      ]],
      body: [[
        currency(totalTenPercent),
        currency(totalSelfReliance),
        currency(grandTotal),
      ]],
      theme: "grid",
      headStyles: {
        fillColor: [22, 101, 52],
        halign: "center",
      },
      bodyStyles: {
        halign: "center",
        fontStyle: "bold",
        fontSize: 11,
      },
      margin: { left: 14, right: 14 },
    });

    const summaryEnd =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } })
        .lastAutoTable?.finalY ?? 68;

    // Sub-Parish financial summary.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("CONTRIBUTIONS BY SUB-PARISH", 14, summaryEnd + 10);

    autoTable(doc, {
      startY: summaryEnd + 14,
      head: [[
        "Sub-Parish",
        "10% Contributions",
        "Self Reliance",
        "Total Contributions",
      ]],
      body: subParishTotals.map(([name, totals]) => [
        name,
        currency(totals.tenPercent),
        currency(totals.selfReliance),
        currency(totals.total),
      ]),
      foot: [[
        "GRAND TOTAL",
        currency(totalTenPercent),
        currency(totalSelfReliance),
        currency(grandTotal),
      ]],
      theme: "grid",
      headStyles: {
        fillColor: [22, 101, 52],
        halign: "center",
      },
      footStyles: {
        fillColor: [226, 232, 240],
        textColor: [15, 23, 42],
        fontStyle: "bold",
      },
      columnStyles: {
        0: { halign: "left" },
        1: { halign: "right" },
        2: { halign: "right" },
        3: { halign: "right" },
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      margin: { left: 14, right: 14 },
    });

    const subParishEnd =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } })
        .lastAutoTable?.finalY ?? summaryEnd + 30;

    // Detailed transactions grouped by Sub-Parish -> Mass Centre -> SCC.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);

    doc.text(
      "DETAILED CONTRIBUTION TRANSACTIONS",
      14,
      subParishEnd + 10
    );

    const detailedRows: Array<Array<string | PdfGroupRow>> = [];

    const grouped = new Map<
      string,
      Map<string, Map<string, typeof sortedRecords>>
    >();

    sortedRecords.forEach((record) => {
      const member = memberMap.get(record.memberId);

      const subParish = member?.subParishName || "Unknown Sub-Parish";
      const massCentre = member?.massCentreName || "Unknown Mass Centre";
      const scc =
        member?.smallChristianCommunityName || "Unknown SCC";

      if (!grouped.has(subParish)) {
        grouped.set(subParish, new Map());
      }

      const massCentreGroups = grouped.get(subParish)!;

      if (!massCentreGroups.has(massCentre)) {
        massCentreGroups.set(massCentre, new Map());
      }

      const sccGroups = massCentreGroups.get(massCentre)!;

      if (!sccGroups.has(scc)) {
        sccGroups.set(scc, []);
      }

      sccGroups.get(scc)!.push(record);
    });

    let parishTotal = 0;

    const subParishNames = [...grouped.keys()].sort((a, b) =>
      a.localeCompare(b)
    );

    subParishNames.forEach((subParishName) => {
      const massCentreGroups = grouped.get(subParishName)!;
      let subParishTotal = 0;

      detailedRows.push([{
        content: `SUB-PARISH: ${subParishName}`,
        colSpan: 4,
        styles: {
          fontStyle: "bold",
          fillColor: [22, 101, 52],
          textColor: [255, 255, 255],
        },
      }]);

      [...massCentreGroups.keys()]
        .sort((a, b) => a.localeCompare(b))
        .forEach((massCentreName) => {
          const sccGroups = massCentreGroups.get(massCentreName)!;
          let massCentreTotal = 0;

          detailedRows.push([{
            content: `MASS CENTRE: ${massCentreName}`,
            colSpan: 4,
            styles: {
              fontStyle: "bold",
              fillColor: [203, 213, 225],
              textColor: [15, 23, 42],
            },
          }]);

          [...sccGroups.keys()]
            .sort((a, b) => a.localeCompare(b))
            .forEach((sccName) => {
              const sccRecords = sccGroups.get(sccName)!;

              const sccTotal = sccRecords.reduce(
                (sum, record) => sum + Number(record.amount),
                0
              );

              massCentreTotal += sccTotal;

              detailedRows.push([{
                content: `SCC: ${sccName}`,
                colSpan: 4,
                styles: {
                  fontStyle: "bold",
                  fillColor: [226, 232, 240],
                  textColor: [15, 23, 42],
                },
              }]);

              sccRecords.forEach((record) => {
                detailedRows.push([
                  record.paymentDate,
                  record.memberName,
                  contributionLabels[record.contributionType],
                  currency(Number(record.amount)),
                ]);
              });

              detailedRows.push([
                "",
                "SCC TOTAL",
                "",
                currency(sccTotal),
              ]);
            });

          subParishTotal += massCentreTotal;

          detailedRows.push([
            "",
            "MASS CENTRE TOTAL",
            "",
            currency(massCentreTotal),
          ]);
        });

      parishTotal += subParishTotal;

      detailedRows.push([
        "",
        "SUB-PARISH TOTAL",
        "",
        currency(subParishTotal),
      ]);
    });

    detailedRows.push([
      "",
      "PARISH GRAND TOTAL",
      "",
      currency(parishTotal),
    ]);

    autoTable(doc, {
      startY: subParishEnd + 14,
      head: [[
        "Date",
        "Member Name",
        "Contribution Type",
        "Amount (KES)",
      ]],
      body: detailedRows,
      theme: "grid",
      headStyles: {
        fillColor: [22, 101, 52],
        halign: "center",
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 105 },
        2: { cellWidth: 65 },
        3: { halign: "right" },
      },
      styles: {
        cellPadding: 2.5,
        overflow: "linebreak",
      },
      margin: { left: 10, right: 10 },
      showHead: "everyPage",
    });

    // Page numbers.
    const pageCount = doc.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
      doc.setPage(page);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100);

      doc.text(
        `St Theresa Catholic Parish | Page ${page} of ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 7,
        { align: "center" }
      );
    }

    const scopeSlug = reportScope
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const periodSlug = isCustomPeriod
      ? "Custom-Period"
      : reportMonth.replace(/\s+/g, "-");

    const filename =
      `St-Theresa-${scopeSlug}-${periodSlug}-Contributions-Report-${formatDate(
        today
      )}.pdf`;

    doc.save(filename);
  };

  const refreshAll = () => {
    refetchRecords();
    refetchMembers();
    refetchSubParishes();
    refetchMassCentres();
    refetchCommunities();
  };

  const loading =
    loadingRecords ||
    loadingMembers ||
    loadingSubParishes ||
    loadingMassCentres ||
    loadingCommunities;

  const hasError =
    recordsError ||
    membersError ||
    subParishesError ||
    massCentresError ||
    communitiesError;

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {reportTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Parish contributions grouped by Sub-Parish, Mass Centre and SCC.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={loading || hasError || filteredRecords.length === 0}
          className="flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50 print:hidden"
        >
          <Printer size={17} />
          Download PDF
        </button>
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 print:hidden">
        <div className="mb-5 flex items-center gap-2">
          <Filter size={19} className="text-emerald-700" />
          <div>
            <h2 className="font-semibold text-slate-800">
              Report Filters
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a reporting period and organizational level.
              Leave a filter blank to include all its records.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="reportStartDate"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              From Date
            </label>
            <input
              id="reportStartDate"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="reportEndDate"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              To Date
            </label>
            <input
              id="reportEndDate"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="reportSubParish"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Sub-Parish
            </label>
            <select
              id="reportSubParish"
              value={selectedSubParishId}
              onChange={(event) => {
                setSelectedSubParishId(event.target.value);
                setSelectedMassCentreId("");
                setSelectedSccId("");
              }}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="">All Sub-Parishes</option>
              {subParishes
                .filter((item) => item.active)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="reportMassCentre"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Mass Centre
            </label>
            <select
              id="reportMassCentre"
              value={selectedMassCentreId}
              disabled={!selectedSubParishId}
              onChange={(event) => {
                setSelectedMassCentreId(event.target.value);
                setSelectedSccId("");
              }}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-100"
            >
              <option value="">
                {selectedSubParishId
                  ? "All Mass Centres"
                  : "Select Sub-Parish first"}
              </option>
              {availableMassCentres.map((centre) => (
                <option key={centre.id} value={centre.id}>
                  {centre.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="reportScc"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Small Christian Community (SCC)
            </label>
            <select
              id="reportScc"
              value={selectedSccId}
              disabled={!selectedMassCentreId}
              onChange={(event) => setSelectedSccId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-100"
            >
              <option value="">
                {selectedMassCentreId
                  ? "All SCCs"
                  : "Select Mass Centre first"}
              </option>
              {availableCommunities.map((community) => (
                <option key={community.id} value={community.id}>
                  {community.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-4 text-xs text-emerald-700">
          Default report: {reportMonth}. Enter a From Date or To Date
          to generate a historical or custom-period report. Clear Filters
          restores the current-month report.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>

          <button
            type="button"
            onClick={refreshAll}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </section>

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center text-sm text-slate-500">
          Loading financial report...
        </div>
      ) : hasError ? (
        <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
          <p className="text-sm text-red-600">
            Unable to load the financial report. Check the backend connection and try again.
          </p>
          <button
            type="button"
            onClick={refreshAll}
            className="mt-4 text-sm font-semibold text-emerald-800 underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* Report heading */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-800">
              St Theresa of the Child Jesus Roman Catholic Church
            </h2>
            <p className="mt-2 text-lg font-bold text-emerald-800">
              {reportTitle}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              General Member Contributions Report
            </p>

            <div className="mt-3 space-y-1 text-xs text-slate-500">
              <p>
                <span className="font-semibold">Report scope:</span>{" "}
                {reportScope}
              </p>
              <p>
                <span className="font-semibold">Reporting period:</span>{" "}
                {reportingPeriod}
              </p>
              <p>
                <span className="font-semibold">Transactions:</span>{" "}
                {filteredRecords.length}
              </p>
              <p>
                <span className="font-semibold">Generated:</span>{" "}
                {new Date().toLocaleDateString("en-KE")}
              </p>
            </div>
          </div>

          {/* Summary cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <TrendingUp className="text-emerald-700" size={23} />
              <p className="mt-3 text-sm text-slate-500">
                Total 10% Contributions
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {currency(totalTenPercent)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <TrendingUp className="text-blue-700" size={23} />
              <p className="mt-3 text-sm text-slate-500">
                Total Self Reliance
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-700">
                {currency(totalSelfReliance)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <Wallet className="text-slate-700" size={23} />
              <p className="mt-3 text-sm text-slate-500">
                Grand Total Contributions
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {currency(grandTotal)}
              </p>
            </div>
          </section>

          {/* Contributions grouped by Sub-Parish */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-800">
                Contributions by Sub-Parish
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Breakdown of 10% and Self Reliance contributions for each Sub-Parish.
              </p>
            </div>

            {subParishTotals.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No contributions available for the selected filters.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="p-3">Sub-Parish</th>
                      <th className="p-3 text-right">10% Contributions</th>
                      <th className="p-3 text-right">Self Reliance</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subParishTotals.map(([name, totals]) => (
                      <tr key={name} className="border-b last:border-0">
                        <td className="p-3 font-semibold text-slate-800">
                          {name}
                        </td>
                        <td className="p-3 text-right text-emerald-700">
                          {currency(totals.tenPercent)}
                        </td>
                        <td className="p-3 text-right text-blue-700">
                          {currency(totals.selfReliance)}
                        </td>
                        <td className="p-3 text-right font-bold text-slate-900">
                          {currency(totals.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                      <td className="p-3">Grand Total</td>
                      <td className="p-3 text-right text-emerald-700">
                        {currency(totalTenPercent)}
                      </td>
                      <td className="p-3 text-right text-blue-700">
                        {currency(totalSelfReliance)}
                      </td>
                      <td className="p-3 text-right">
                        {currency(grandTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          {/* Detailed transaction records */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-800">
                Contribution Transaction Details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Individual member payments included in this filtered report.
              </p>
            </div>

            {sortedRecords.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No transactions available for the selected filters.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1200px] text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="p-3">Date</th>
                      <th className="p-3">Member</th>
                      <th className="p-3">National ID</th>
                      <th className="p-3">Sub-Parish</th>
                      <th className="p-3">Mass Centre</th>
                      <th className="p-3">SCC</th>
                      <th className="p-3">Contribution</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRecords.map((record) => {
                      const member = memberMap.get(record.memberId);

                      return (
                        <tr key={record.id} className="border-b last:border-0">
                          <td className="p-3 text-slate-600">
                            {record.paymentDate}
                          </td>
                          <td className="p-3 font-medium text-slate-800">
                            {record.memberName}
                          </td>
                          <td className="p-3 text-slate-600">
                            {record.nationalId}
                          </td>
                          <td className="p-3 text-slate-600">
                            {member?.subParishName || "Unknown"}
                          </td>
                          <td className="p-3 text-slate-600">
                            {member?.massCentreName || "Unknown"}
                          </td>
                          <td className="p-3 text-slate-600">
                            {member?.smallChristianCommunityName || "Unknown"}
                          </td>
                          <td className="p-3 text-slate-700">
                            {contributionLabels[record.contributionType]}
                          </td>
                          <td className="p-3 text-right font-semibold text-slate-800">
                            {currency(Number(record.amount))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-300 bg-slate-50 font-bold">
                      <td colSpan={7} className="p-3 text-right">
                        Total Contributions
                      </td>
                      <td className="p-3 text-right">
                        {currency(grandTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <style>{`
        @media print {
          @page {
            size: landscape;
            margin: 12mm;
          }

          body {
            background: white !important;
          }

          button {
            display: none !important;
          }

          main {
            overflow: visible !important;
          }

          .overflow-x-auto {
            overflow: visible !important;
          }

          table {
            width: 100% !important;
            font-size: 10px !important;
          }

          section, .rounded-xl, .rounded-2xl {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
