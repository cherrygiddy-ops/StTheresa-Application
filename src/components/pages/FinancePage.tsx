import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useCreateMember from "@/hooks/members/useCreateMember";
import useSubParishes from "@/hooks/organization/useSubParishes";
import useCommunities from "@/hooks/organization/useCommunities";
import type { MemberRequest } from "@/entities/MemberRequest";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarDays,
  Plus,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import useMembers from "@/hooks/members/useMembers";
import useCreateFinancialRecord from "@/hooks/finance/useCreateFinancialRecord";
import MemberFinancialRecordService from "@/services/MemberFinancialRecordService";
import queryKeys from "@/hooks/queryKeys";

import type {
  ContributionType,
  PaymentMethod,
} from "@/entities/MemberFinancialRecordRequest";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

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

const paymentLabels: Record<PaymentMethod, string> = {
  CASH: "Cash",
  MPESA: "M-Pesa",
  BANK_TRANSFER: "Bank Transfer",
  CHEQUE: "Cheque",
  CARD: "Card",
  OTHER: "Other",
};

export default function FinancePage() {
  const [memberId, setMemberId] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [newMember, setNewMember] = useState<MemberRequest>({
    nationalId: "",
    fullName: "",
    phoneNumber: "",
    subParishId: "",
    smallChristianCommunityId: "",
  });
  const [subParishSearch, setSubParishSearch] = useState("");
  const [sccSearch, setSccSearch] = useState("");

  const [contributionType, setContributionType] =
    useState<ContributionType>("TEN_PERCENT");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(today());
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("MPESA");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");

  const { data: members = [], isLoading: loadingMembers, refetch: refetchMembers } = useMembers();

  const createMember = useCreateMember();
  const { data: subParishes = [], isLoading: loadingSubParishes } = useSubParishes();
  const { data: communities = [], isLoading: loadingCommunities } =
    useCommunities(newMember.subParishId);

  const filteredSubParishes = subParishes.filter((item) =>
    item.name.toLowerCase().includes(subParishSearch.trim().toLowerCase())
  );

  const filteredCommunities = communities.filter((item) =>
    item.name.toLowerCase().includes(sccSearch.trim().toLowerCase())
  );

  const {
    data: records = [],
    isLoading: loadingRecords,
    isError: recordsError,
    refetch: refetchRecords,
  } = useQuery({
    queryKey: queryKeys.finance.all,
    queryFn: () => MemberFinancialRecordService.getAll(),
  });

  const createRecord = useCreateFinancialRecord();
  const queryClient = useQueryClient();

  const deleteRecord = useMutation({
    mutationFn: (id: string) =>
      MemberFinancialRecordService.deleteRecord(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.finance.all,
      });
      toast.success("Contribution record deleted successfully.");
    },
    onError: () => {
      toast.error("Failed to delete contribution record.");
    },
  });

  const selectedMember = members.find((member) => member.id === memberId);

  const filteredMembers = useMemo(() => {
    const query = memberSearch.trim().toLowerCase();

    if (!query) return members;

    return members.filter(
      (member) =>
        member.fullName.toLowerCase().includes(query) ||
        member.nationalId.toLowerCase().includes(query) ||
        member.phoneNumber.toLowerCase().includes(query)
    );
  }, [members, memberSearch]);

  const handleCreateMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!newMember.subParishId || !newMember.smallChristianCommunityId) {
      toast.error("Please select both Sub-Parish and SCC.");
      return;
    }

    try {
      const created = await createMember.mutateAsync({
        ...newMember,
        nationalId: newMember.nationalId.trim().toUpperCase(),
        fullName: newMember.fullName.trim(),
        phoneNumber: newMember.phoneNumber.trim(),
      });

      await refetchMembers();

      setMemberId(created.id);
      setMemberSearch(`${created.fullName} (${created.nationalId})`);
      setMemberDropdownOpen(false);

      setAddMemberOpen(false);
      setNewMember({
        nationalId: "",
        fullName: "",
        phoneNumber: "",
        subParishId: "",
        smallChristianCommunityId: "",
      });
      setSubParishSearch("");
      setSccSearch("");

      toast.success("Member added and selected successfully.");
    } catch {
      // The registration hook displays the server error.
    }
  };

  const tenPercentTotal = records
    .filter((record) => record.contributionType === "TEN_PERCENT")
    .reduce((sum, record) => sum + Number(record.amount), 0);

  const selfRelianceTotal = records
    .filter((record) => record.contributionType === "SELF_RELIANCE")
    .reduce((sum, record) => sum + Number(record.amount), 0);

  const grandTotal = tenPercentTotal + selfRelianceTotal;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const numericAmount = Number(amount);

    if (!memberId) {
      toast.error("Please select a registered member.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.error("Enter a valid contribution amount.");
      return;
    }

    createRecord.mutate(
      {
        memberId,
        contributionType,
        amount: numericAmount,
        paymentDate,
        paymentMethod,
        reference: reference.trim() || undefined,
        description: description.trim() || undefined,
      },
      {
        onSuccess: () => {
          setMemberId("");
          setMemberSearch("");
          setAmount("");
          setPaymentDate(today());
          setPaymentMethod("MPESA");
          setReference("");
          setDescription("");
          setContributionType("TEN_PERCENT");
          refetchRecords();
        },
      }
    );
  };

  const sortedRecords = [...records].sort((a, b) =>
    b.paymentDate.localeCompare(a.paymentDate)
  );

  const filteredHistoryRecords = sortedRecords.filter((record) => {
    const query = historySearch.trim().toLowerCase();

    if (!query) return true;

    const member = members.find((item) => item.id === record.memberId);

    return (
      record.memberName.toLowerCase().includes(query) ||
      record.nationalId.toLowerCase().includes(query) ||
      (member?.phoneNumber ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Financial Records
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Record and track member contributions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetchRecords()}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Refresh Records
        </button>
      </div>

      {/* Contribution summaries */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total 10% Contributions
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-700">
                {loadingRecords ? "..." : currency(tenPercentTotal)}
              </p>
            </div>
            <ArrowUpCircle className="text-emerald-700" size={27} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Self Reliance
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-700">
                {loadingRecords ? "..." : currency(selfRelianceTotal)}
              </p>
            </div>
            <Wallet className="text-blue-700" size={27} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Contributions
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {loadingRecords ? "..." : currency(grandTotal)}
              </p>
            </div>
            <Wallet className="text-slate-700" size={27} />
          </div>
        </div>
      </div>

      {/* Contribution form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
            <Plus size={22} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Record Member Contribution
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a member and enter their payment details.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
          {/* Searchable member dropdown */}
          <div className="relative md:col-span-2">
            <label
              htmlFor="financialMember"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Member
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="financialMember"
                type="text"
                autoComplete="off"
                required
                value={memberSearch}
                placeholder={
                  loadingMembers
                    ? "Loading members..."
                    : "Search by member name, National ID or phone"
                }
                disabled={loadingMembers}
                onFocus={() => setMemberDropdownOpen(true)}
                onChange={(event) => {
                  setMemberSearch(event.target.value);
                  setMemberId("");
                  setMemberDropdownOpen(true);
                }}
                onBlur={() => {
                  setTimeout(() => setMemberDropdownOpen(false), 150);
                }}
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
              />
            </div>

            {memberDropdownOpen && (
              <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setMemberId(member.id);
                        setMemberSearch(
                          `${member.fullName} (${member.nationalId})`
                        );
                        setMemberDropdownOpen(false);
                      }}
                      className="block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-emerald-50 last:border-0"
                    >
                      <p className="text-sm font-semibold text-slate-800">
                        {member.fullName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID: {member.nationalId} · {member.phoneNumber}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {member.subParishName} · {member.smallChristianCommunityName}
                      </p>
                    </button>
                  ))
                ) : (
                  <div className="p-4">
                    <p className="text-sm text-slate-500">
                      No matching members found.
                    </p>
                    {memberSearch.trim() && (
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setNewMember((current) => ({
                            ...current,
                            nationalId: "",
                            fullName: "",
                            phoneNumber: "",
                            subParishId: "",
                            smallChristianCommunityId: "",
                          }));
                          setSubParishSearch("");
                          setSccSearch("");
                          setMemberDropdownOpen(false);
                          setAddMemberOpen(true);
                        }}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
                      >
                        <Plus size={17} />
                        Add New Member
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {selectedMember && (
              <p className="mt-2 text-xs font-medium text-emerald-700">
                Selected: {selectedMember.fullName}
              </p>
            )}

            {!loadingMembers && members.length === 0 && (
              <p className="mt-2 text-xs text-amber-700">
                No registered members found. Register members before recording contributions.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="contributionType"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Contribution Type
            </label>
            <select
              id="contributionType"
              value={contributionType}
              onChange={(event) =>
                setContributionType(event.target.value as ContributionType)
              }
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="TEN_PERCENT">10% Contribution</option>
              <option value="SELF_RELIANCE">Self Reliance</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="contributionAmount"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Amount (KES)
            </label>
            <input
              id="contributionAmount"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="paymentDate"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Payment Date
            </label>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="paymentDate"
                type="date"
                required
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 pl-10 text-sm outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="paymentMethod"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Payment Method
            </label>
            <select
              id="paymentMethod"
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value as PaymentMethod)
              }
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="MPESA">M-Pesa</option>
              <option value="CASH">Cash</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CHEQUE">Cheque</option>
              <option value="CARD">Card</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="paymentReference"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Payment Reference
            </label>
            <input
              id="paymentReference"
              type="text"
              maxLength={100}
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="e.g. M-Pesa transaction code"
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="contributionDescription"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Description (Optional)
            </label>
            <input
              id="contributionDescription"
              type="text"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Additional payment details"
              className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={
                createRecord.isPending ||
                !memberId ||
                !amount ||
                Number(amount) <= 0 ||
                members.length === 0
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {createRecord.isPending
                ? "Saving Contribution..."
                : "Save Contribution"}
            </button>
          </div>
        </form>
      </div>

      {/* Add New Member Modal */}
      {addMemberOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setAddMemberOpen(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Register New Member
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add the member before recording their contribution.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddMemberOpen(false)}
                className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
                aria-label="Close registration"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  National ID
                </label>
                <input
                  required
                  maxLength={50}
                  value={newMember.nationalId}
                  onChange={(event) =>
                    setNewMember({ ...newMember, nationalId: event.target.value })
                  }
                  placeholder="Enter National ID"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  required
                  maxLength={200}
                  value={newMember.fullName}
                  onChange={(event) =>
                    setNewMember({ ...newMember, fullName: event.target.value })
                  }
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  required
                  maxLength={30}
                  value={newMember.phoneNumber}
                  onChange={(event) =>
                    setNewMember({ ...newMember, phoneNumber: event.target.value })
                  }
                  placeholder="Enter phone number"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <div className="relative">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Sub-Parish
                </label>
                <input
                  required
                  autoComplete="off"
                  value={subParishSearch}
                  onChange={(event) => {
                    setSubParishSearch(event.target.value);
                    setNewMember({
                      ...newMember,
                      subParishId: "",
                      smallChristianCommunityId: "",
                    });
                    setSccSearch("");
                  }}
                  placeholder={loadingSubParishes ? "Loading Sub-Parishes..." : "Search Sub-Parish"}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600"
                />
                {subParishSearch && !newMember.subParishId && (
                  <div className="absolute z-40 mt-1 max-h-40 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                    {filteredSubParishes.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setNewMember({
                            ...newMember,
                            subParishId: item.id,
                            smallChristianCommunityId: "",
                          });
                          setSubParishSearch(item.name);
                          setSccSearch("");
                        }}
                        className="block w-full px-4 py-3 text-left text-sm hover:bg-emerald-50"
                      >
                        {item.name}
                      </button>
                    ))}
                    {filteredSubParishes.length === 0 && (
                      <p className="px-4 py-3 text-sm text-slate-500">
                        No Sub-Parish found.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="relative">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Small Christian Community (SCC)
                </label>
                <input
                  required
                  autoComplete="off"
                  disabled={!newMember.subParishId}
                  value={sccSearch}
                  onChange={(event) => {
                    setSccSearch(event.target.value);
                    setNewMember({
                      ...newMember,
                      smallChristianCommunityId: "",
                    });
                  }}
                  placeholder={
                    !newMember.subParishId
                      ? "Select Sub-Parish first"
                      : loadingCommunities
                        ? "Loading SCCs..."
                        : "Search SCC"
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-emerald-600 disabled:bg-slate-100"
                />
                {sccSearch && !newMember.smallChristianCommunityId && (
                  <div className="absolute z-40 mt-1 max-h-40 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                    {filteredCommunities.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setNewMember({
                            ...newMember,
                            smallChristianCommunityId: item.id,
                          });
                          setSccSearch(item.name);
                        }}
                        className="block w-full px-4 py-3 text-left text-sm hover:bg-emerald-50"
                      >
                        {item.name}
                      </button>
                    ))}
                    {filteredCommunities.length === 0 && !loadingCommunities && (
                      <p className="px-4 py-3 text-sm text-slate-500">
                        No SCC found in this Sub-Parish.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-col-reverse gap-3 md:col-span-2 md:flex-row md:justify-end">
                <button
                  type="button"
                  onClick={() => setAddMemberOpen(false)}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createMember.isPending ||
                    !newMember.subParishId ||
                    !newMember.smallChristianCommunityId
                  }
                  className="rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {createMember.isPending ? "Registering Member..." : "Register Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribution history */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Contribution History
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredHistoryRecords.length} matching contributions
            </p>
          </div>
          <Wallet size={24} className="text-emerald-700" />
        </div>

        <div className="relative mb-5">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={historySearch}
            onChange={(event) => setHistorySearch(event.target.value)}
            placeholder="Search contribution history by member name, National ID or phone"
            className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {loadingRecords ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading contribution records...
          </p>
        ) : recordsError ? (
          <div className="py-10 text-center">
            <p className="text-sm text-red-600">
              Failed to load contribution records.
            </p>
            <button
              type="button"
              onClick={() => refetchRecords()}
              className="mt-3 text-sm font-semibold text-emerald-800 underline"
            >
              Try again
            </button>
          </div>
        ) : records.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No contributions have been recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Member</th>
                  <th className="px-3 py-3">Contribution</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Method</th>
                  <th className="px-3 py-3">Reference</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-3 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistoryRecords.map((record, index) => (
                  <tr
                    key={record.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-3 py-4 text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-3 py-4">
                      <p className="font-semibold text-slate-800">
                        {record.memberName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID: {record.nationalId}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                          record.contributionType === "TEN_PERCENT"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {record.contributionType === "TEN_PERCENT" ? (
                          <ArrowUpCircle size={13} />
                        ) : (
                          <ArrowDownCircle size={13} />
                        )}
                        {contributionLabels[record.contributionType]}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {record.paymentDate}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {paymentLabels[record.paymentMethod]}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {record.reference || "—"}
                    </td>
                    <td className="px-3 py-4 text-right font-semibold text-slate-800">
                      {currency(Number(record.amount))}
                    </td>
                    <td className="px-3 py-4 text-center">
                      <button
                        type="button"
                        disabled={deleteRecord.isPending}
                        onClick={() => {
                          const confirmed = window.confirm(
                            `Are you sure you want to delete this ${contributionLabels[record.contributionType]} record for ${record.memberName}, amounting to ${currency(Number(record.amount))}? This action cannot be undone.`
                          );

                          if (confirmed) {
                            deleteRecord.mutate(record.id);
                          }
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}





