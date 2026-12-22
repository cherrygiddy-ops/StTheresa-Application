import { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Printer,
  TrendingUp,
  Wallet,
  RefreshCw,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import useMembers from "@/hooks/members/useMembers";
import MemberFinancialRecordService from "@/services/MemberFinancialRecordService";
import SubParishService from "@/services/SubParishService";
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

export default function ReportsPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedSubParishId, setSelectedSubParishId] = useState("");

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

  const memberMap = useMemo(
    () => new Map(members.map((member) => [member.id, member])),
    [members]
  );

  const selectedSubParish = subParishes.find(
    (subParish) => subParish.id === selectedSubParishId
  );

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (startDate && record.paymentDate < startDate) return false;
      if (endDate && record.paymentDate > endDate) return false;

      if (selectedSubParishId) {
        const member = memberMap.get(record.memberId);
        if (member?.subParishId !== selectedSubParishId) return false;
      }

      return true;
    });
  }, [records, startDate, endDate, selectedSubParishId, memberMap]);
  const totalTenPercent = filteredRecords
    .filter((record) => record.contributionType === "TEN_PERCENT")
    .reduce((sum, record) => sum + Number(record.amount), 0);

  const totalSelfReliance = filteredRecords
    .filter((record) => record.contributionType === "SELF_RELIANCE")
    .reduce((sum, record) => sum + Number(record.amount), 0);

  const grandTotal = totalTenPercent + totalSelfReliance;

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
      const subParishName = member?.subParishName || "Unknown Sub-Parish";

      if (!totals[subParishName]) {
        totals[subParishName] = {
          tenPercent: 0,
          selfReliance: 0,
          total: 0,
        };
      }

      const amount = Number(record.amount);

      if (record.contributionType === "TEN_PERCENT") {
        totals[subParishName].tenPercent += amount;
      } else if (record.contributionType === "SELF_RELIANCE") {
        totals[subParishName].selfReliance += amount;
      }

      totals[subParishName].total += amount;
    });

    return Object.entries(totals).sort((a, b) =>
      a[0].localeCompare(b[0])
    );
  }, [filteredRecords, memberMap]);

  const sortedRecords = [...filteredRecords].sort((a, b) =>
    b.paymentDate.localeCompare(a.paymentDate)
  );

  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setProperties({
      title: `St Theresa Catholic Parish - ${selectedSubParish?.name || "Entire Parish"} Financial Contributions Report`,
      subject: "Member contributions grouped by Sub-Parish",
      author: "St Theresa Catholic Parish",
    });

    // Report heading
    doc.setFont("helvetica", "bold");
    doc.setFontSize(19);
    doc.text("ST THERESA OF THE CHILD JESUS ROMAN CATHOLIC CHURCH", pageWidth / 2, 17, {
      align: "center",
    });

    doc.setFontSize(14);
    doc.text("GENERAL FINANCIAL CONTRIBUTIONS REPORT", pageWidth / 2, 25, {
      align: "center",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    const period = startDate || endDate
      ? `${startDate || "Beginning"} to ${endDate || "Present"}`
      : "All recorded transactions";

    doc.text(`Report Scope: ${selectedSubParish?.name || "Entire Parish"}`, 14, 31);
    doc.text(`Reporting Period: ${period}`, 14, 38);
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-KE")}`,
      pageWidth - 14,
      34,
      { align: "right" }
    );

    // Financial summary
    autoTable(doc, {
      startY: 43,
      head: [["10% Contributions", "Self Reliance", "Grand Total"]],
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
        .lastAutoTable?.finalY ?? 60;

    // Sub-Parish contribution summary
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

    // Detailed contribution transactions
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(
      "DETAILED CONTRIBUTION TRANSACTIONS",
      14,
      subParishEnd + 10
    );

    const detailedRows = (() => {
      const grouped = new Map<string, Map<string, typeof sortedRecords>>();

      sortedRecords.forEach((record) => {
        const member = memberMap.get(record.memberId);
        const subParish = member?.subParishName || "Unknown Sub-Parish";
        const scc = member?.smallChristianCommunityName || "Unknown SCC";

        if (!grouped.has(subParish)) {
          grouped.set(subParish, new Map());
        }

        const sccGroups = grouped.get(subParish)!;

        if (!sccGroups.has(scc)) {
          sccGroups.set(scc, []);
        }

        sccGroups.get(scc)!.push(record);
      });

      const rows: Array<Array<string | {
        content: string;
        colSpan: number;
        styles: {
          fontStyle: "bold";
          fillColor: number[];
          textColor?: number[];
        };
      }>> = [];

      const subParishNames = [...grouped.keys()].sort((a, b) =>
        a.localeCompare(b)
      );

      subParishNames.forEach((subParishName) => {
        const sccGroups = grouped.get(subParishName)!;
        let subParishTotal = 0;

        rows.push([{
          content: `SUB-PARISH: ${subParishName}`,
          colSpan: 4,
          styles: {
            fontStyle: "bold",
            fillColor: [22, 101, 52],
            textColor: [255, 255, 255],
          },
        }]);

        [...sccGroups.keys()].sort((a, b) => a.localeCompare(b))
          .forEach((sccName) => {
            const sccRecords = sccGroups.get(sccName)!;
            const sccTotal = sccRecords.reduce(
              (sum, record) => sum + Number(record.amount),
              0
            );

            subParishTotal += sccTotal;

            rows.push([{
              content: `SCC: ${sccName}`,
              colSpan: 4,
              styles: {
                fontStyle: "bold",
                fillColor: [226, 232, 240],
                textColor: [15, 23, 42],
              },
            }]);

            sccRecords.forEach((record) => {
              rows.push([
                record.paymentDate,
                record.memberName,
                contributionLabels[record.contributionType],
                currency(Number(record.amount)),
              ]);
            });

            rows.push([
              "",
              "SCC TOTAL",
              "",
              currency(sccTotal),
            ]);
          });

        rows.push([
          "",
          "SUB-PARISH TOTAL",
          "",
          currency(subParishTotal),
        ]);
      });

      rows.push([
        "",
        selectedSubParish ? "SUB-PARISH GRAND TOTAL" : "PARISH GRAND TOTAL",
        "",
        currency(grandTotal),
      ]);

      return rows;
    })();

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

    // Page numbers
    const pageCount = doc.internal.getNumberOfPages();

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

    const scopeSlug = (selectedSubParish?.name || "Entire-Parish")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const filename = `St-Theresa-${scopeSlug}-Contributions-Report-${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
  };

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");
    setSelectedSubParishId("");
  };

  const loading = loadingRecords || loadingMembers || loadingSubParishes;
  const hasError = recordsError || membersError || subParishesError;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            General Financial Report
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Parish member contribution report grouped by Sub-Parish.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={loading || hasError}
          className="flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 print:hidden"
        >
          <Printer size={17} />
          Download PDF
        </button>
      </div>

      {/* Reporting period */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 print:hidden">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-800">
            Reporting Period
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Filter contributions using their payment dates.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4">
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
              className="rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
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
              className="rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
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
              onChange={(event) => setSelectedSubParishId(event.target.value)}
              className="rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="">All Parish</option>
              {subParishes.map((subParish) => (
                <option key={subParish.id} value={subParish.id}>
                  {subParish.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>

          <button
            type="button"
            onClick={() => {
              refetchRecords();
              refetchMembers();
            }}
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
            onClick={() => {
              refetchRecords();
              refetchMembers();
            }}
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
              St Theresa Catholic Parish
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              General Member Contributions Report
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Generated: {new Date().toLocaleDateString("en-KE")}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Reporting period:{" "}
              {startDate || endDate
                ? `${startDate || "Beginning"} to ${endDate || "Present"}`
                : "All recorded transactions"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Transactions: {filteredRecords.length}
            </p>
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
                No contributions available for the selected reporting period.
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
                Individual member payments included in this report.
              </p>
            </div>

            {sortedRecords.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No transactions available for this report.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="p-3">Date</th>
                      <th className="p-3">Member</th>
                      <th className="p-3">National ID</th>
                      <th className="p-3">Sub-Parish</th>
                      <th className="p-3">Contribution</th>
                      <th className="p-3">Reference</th>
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
                          <td className="p-3 text-slate-700">
                            {contributionLabels[record.contributionType]}
                          </td>
                          <td className="p-3 text-slate-600">
                            {record.reference || "Ã¢â‚¬â€"}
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
                      <td colSpan={6} className="p-3 text-right">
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
