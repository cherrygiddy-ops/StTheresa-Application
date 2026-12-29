
import { useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  BookOpen,
  CalendarDays,
  CheckCircle,
  ChevronDown,
  Church,
  ClipboardList,
  FileText,
  Heart,
  Plus,
  Printer,
  Search,
  Trash2,
  Users,
  X,
  Pencil,
  Droplets,
  Flame,
  Cross,
  HandHeart,
} from "lucide-react";

type SacramentType =
  | "Baptism"
  | "First Holy Communion"
  | "Confirmation"
  | "Reconciliation"
  | "Matrimony"
  | "Anointing of the Sick"
  | "Holy Orders";

type SacramentRecord = {
  id: string;
  memberName: string;
  nationalId: string;
  sacrament: SacramentType;
  date: string;
  minister: string;
  location: string;
  sponsor: string;
  certificateNumber: string;
  notes: string;
};

const sacramentTypes: {
  name: SacramentType;
  description: string;
  icon: typeof BookOpen;
}[] = [
  {
    name: "Baptism",
    description: "Records of Christian initiation",
    icon: Droplets,
  },
  {
    name: "First Holy Communion",
    description: "First reception of the Eucharist",
    icon: BookOpen,
  },
  {
    name: "Confirmation",
    description: "Sacrament of strengthening in faith",
    icon: Flame,
  },
  {
    name: "Reconciliation",
    description: "Records of confession",
    icon: Heart,
  },
  {
    name: "Matrimony",
    description: "Marriage sacramental records",
    icon: Heart,
  },
  {
    name: "Anointing of the Sick",
    description: "Pastoral care and anointing records",
    icon: HandHeart,
  },
  {
    name: "Holy Orders",
    description: "Ordination records",
    icon: Cross,
  },
];

const initialRecords: SacramentRecord[] = [
  {
    id: "1",
    memberName: "John Kipchumba",
    nationalId: "12345678",
    sacrament: "Baptism",
    date: "2026-01-12",
    minister: "Rev. Fr. Peter",
    location: "St Theresa Main Church",
    sponsor: "James Kiprotich",
    certificateNumber: "BAP-2026-001",
    notes: "Baptism celebrated during Sunday Mass.",
  },
  {
    id: "2",
    memberName: "Mary Chebet",
    nationalId: "23456789",
    sacrament: "First Holy Communion",
    date: "2026-03-15",
    minister: "Rev. Fr. Peter",
    location: "St Theresa Main Church",
    sponsor: "Catechist Anne",
    certificateNumber: "FHC-2026-001",
    notes: "First Holy Communion.",
  },
  {
    id: "3",
    memberName: "David Kiptoo",
    nationalId: "34567890",
    sacrament: "Confirmation",
    date: "2026-05-20",
    minister: "Bishop of the Diocese",
    location: "St Theresa Main Church",
    sponsor: "Joseph Rono",
    certificateNumber: "CON-2026-001",
    notes: "Confirmation ceremony.",
  },
  {
    id: "4",
    memberName: "Grace Jepkosgei",
    nationalId: "45678901",
    sacrament: "Matrimony",
    date: "2026-06-10",
    minister: "Rev. Fr. Michael",
    location: "St Theresa Main Church",
    sponsor: "Peter and Mary",
    certificateNumber: "MAT-2026-001",
    notes: "Marriage celebrated in the parish.",
  },
  {
    id: "5",
    memberName: "Samuel Rotich",
    nationalId: "56789012",
    sacrament: "Baptism",
    date: "2026-07-05",
    minister: "Rev. Fr. Peter",
    location: "St Theresa Main Church",
    sponsor: "Daniel Rotich",
    certificateNumber: "BAP-2026-002",
    notes: "",
  },
];

const emptyForm = {
  memberName: "",
  nationalId: "",
  sacrament: "Baptism" as SacramentType,
  date: "",
  minister: "",
  location: "St Theresa Main Church",
  sponsor: "",
  notes: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export default function SacramentsPage() {
  const [records, setRecords] = useState(initialRecords);
  const [activeTab, setActiveTab] = useState("All Records");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] =
    useState<SacramentRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const totalRecords = records.length;
  const currentYearRecords = records.filter(
    (item) => item.date.startsWith("2026")
  ).length;

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesTab =
        activeTab === "All Records" || record.sacrament === activeTab;

      const matchesSearch =
        !term ||
        [
          record.memberName,
          record.nationalId,
          record.sacrament,
          record.minister,
          record.certificateNumber,
        ]
          .join(" ")
          .toLowerCase()
          .includes(term);

      const matchesDate =
        !dateFilter || record.date.startsWith(dateFilter);

      return matchesTab && matchesSearch && matchesDate;
    });
  }, [records, activeTab, search, dateFilter]);

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (record: SacramentRecord) => {
    setEditingId(record.id);
    setForm({
      memberName: record.memberName,
      nationalId: record.nationalId,
      sacrament: record.sacrament,
      date: record.date,
      minister: record.minister,
      location: record.location,
      sponsor: record.sponsor,
      notes: record.notes,
    });
    setFormError("");
    setShowForm(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (
      !form.memberName.trim() ||
      !form.nationalId.trim() ||
      !form.date ||
      !form.minister.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    const record: SacramentRecord = {
      ...form,
      id: editingId ?? `DEMO-${Date.now()}`,
      memberName: form.memberName.trim(),
      nationalId: form.nationalId.trim(),
      minister: form.minister.trim(),
      certificateNumber:
        editingId
          ? records.find((item) => item.id === editingId)!
              .certificateNumber
          : `${form.sacrament === "Baptism" ? "BAP" : "SAC"}-2026-${String(
              records.length + 1
            ).padStart(3, "0")}`,
    };

    if (editingId) {
      setRecords((current) =>
        current.map((item) =>
          item.id === editingId ? record : item
        )
      );
    } else {
      setRecords((current) => [record, ...current]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteRecord = (id: string) => {
    if (!window.confirm("Delete this demo sacramental record?")) return;

    setRecords((current) => current.filter((item) => item.id !== id));
  };

  const printCertificate = (record: SacramentRecord) => {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to print the certificate.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sacramental Certificate</title>
        <style>
          body {
            font-family: Georgia, serif;
            padding: 55px;
            color: #1e293b;
            text-align: center;
          }
          .certificate {
            border: 8px double #047857;
            padding: 45px;
            min-height: 550px;
          }
          h1 { color: #065f46; font-size: 30px; }
          h2 { margin-top: 55px; font-size: 26px; }
          .name { font-size: 25px; font-weight: bold; }
          .number { margin-top: 35px; color: #64748b; }
          .footer { margin-top: 70px; }
        </style>
      </head>
      <body>
        <div class="certificate">
          <h1>ST THERESA OF THE CHILD JESUS</h1>
          <h3>ROMAN CATHOLIC CHURCH</h3>
          <h2>SACRAMENTAL CERTIFICATE</h2>
          <p>This is to certify that</p>
          <p class="name">${record.memberName}</p>
          <p>National ID: ${record.nationalId}</p>
          <p>Received the Sacrament of</p>
          <h2>${record.sacrament}</h2>
          <p>On ${new Date(record.date + "T00:00:00").toLocaleDateString()}</p>
          <p>At ${record.location}</p>
          <p>Minister: ${record.minister}</p>
          <p>Sponsor / Witness: ${record.sponsor || "N/A"}</p>
          <p class="number">Certificate No: ${record.certificateNumber}</p>
          <div class="footer">
            ___________________________<br/>
            Parish Priest / Authorized Minister
          </div>
          <p><small>DEMO CERTIFICATE — NOT AN OFFICIAL PARISH DOCUMENT</small></p>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sacrament Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and maintain parish sacramental records.
          </p>
          <span className="mt-2 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            DEMO MODE · Sample records only
          </span>
        </div>

        <button
          onClick={openNewForm}
          className="flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          <Plus size={18} />
          Register Sacrament
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Records",
            value: totalRecords,
            icon: ClipboardList,
          },
          {
            label: "Records This Year",
            value: currentYearRecords,
            icon: CalendarDays,
          },
          {
            label: "Certificates Issued",
            value: totalRecords,
            icon: FileText,
          },
          {
            label: "Sacrament Types",
            value: sacramentTypes.length,
            icon: Church,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{item.label}</p>
              <item.icon size={21} className="text-emerald-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Sacrament Categories</h2>
          <span className="text-xs text-slate-500">
            Seven Catholic Sacraments
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {sacramentTypes.map((item) => {
            const Icon = item.icon;
            const count = records.filter(
              (record) => record.sacrament === item.name
            ).length;

            return (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={`rounded-xl border bg-white p-4 text-left transition hover:border-emerald-500 hover:shadow-sm ${
                  activeTab === item.name
                    ? "border-emerald-600 ring-2 ring-emerald-100"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-800">
                    <Icon size={21} />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                    {count}
                  </span>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  {item.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-800">
              Sacramental Register
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View, search and manage sacramental records.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-lg border px-3">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search records..."
                className="w-40 py-2.5 text-sm outline-none"
              />
            </div>

            <input
              type="month"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-lg border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {["All Records", ...sacramentTypes.map((item) => item.name)].map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  activeTab === tab
                    ? "bg-emerald-800 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <th className="p-3">Member</th>
                <th className="p-3">Sacrament</th>
                <th className="p-3">Date</th>
                <th className="p-3">Minister</th>
                <th className="p-3">Certificate No.</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id} className="border-b last:border-0">
                  <td className="p-3">
                    <p className="font-semibold text-slate-800">
                      {record.memberName}
                    </p>
                    <p className="text-xs text-slate-500">
                      ID: {record.nationalId}
                    </p>
                  </td>
                  <td className="p-3">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                      {record.sacrament}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600">
                    {new Date(record.date + "T00:00:00").toLocaleDateString()}
                  </td>
                  <td className="p-3 text-slate-600">{record.minister}</td>
                  <td className="p-3 font-mono text-xs text-slate-600">
                    {record.certificateNumber}
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        title="View certificate"
                        className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50"
                      >
                        <FileText size={17} />
                      </button>
                      <button
                        onClick={() => openEditForm(record)}
                        title="Edit record"
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        onClick={() => deleteRecord(record.id)}
                        title="Delete demo record"
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRecords.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">
            No sacramental records found.
          </p>
        )}

        <div className="mt-4 border-t pt-4 text-xs text-slate-500">
          Showing {filteredRecords.length} of {records.length} records
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  {editingId ? "Edit Sacramental Record" : "Register Sacrament"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the sacramental details below.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Sacrament *
                  </label>
                  <select
                    required
                    value={form.sacrament}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sacrament: e.target.value as SacramentType,
                      })
                    }
                    className={inputClass}
                  >
                    {sacramentTypes.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Member Full Name *
                  </label>
                  <input
                    required
                    value={form.memberName}
                    onChange={(e) =>
                      setForm({ ...form, memberName: e.target.value })
                    }
                    placeholder="Enter member name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    National ID *
                  </label>
                  <input
                    required
                    value={form.nationalId}
                    onChange={(e) =>
                      setForm({ ...form, nationalId: e.target.value })
                    }
                    placeholder="Enter National ID"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Minister *
                  </label>
                  <input
                    required
                    value={form.minister}
                    onChange={(e) =>
                      setForm({ ...form, minister: e.target.value })
                    }
                    placeholder="Priest / Bishop"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Church / Location
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium">
                    Sponsor / Godparent / Witness
                  </label>
                  <input
                    value={form.sponsor}
                    onChange={(e) =>
                      setForm({ ...form, sponsor: e.target.value })
                    }
                    placeholder="Enter sponsor or witness name"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Additional sacramental details..."
                    className={inputClass}
                  />
                </div>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-4 py-2.5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
                >
                  {editingId ? "Update Record" : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">
                Sacramental Certificate
              </h2>
              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="rounded-xl border-4 border-double border-emerald-800 p-6 text-center">
              <Church className="mx-auto text-emerald-800" size={35} />
              <h3 className="mt-3 font-bold text-emerald-900">
                ST THERESA OF THE CHILD JESUS
              </h3>
              <p className="text-xs text-slate-500">
                ROMAN CATHOLIC CHURCH
              </p>
              <h2 className="my-8 text-xl font-bold">
                SACRAMENTAL CERTIFICATE
              </h2>
              <p className="text-sm">This is to certify that</p>
              <p className="my-3 text-xl font-bold">
                {selectedRecord.memberName}
              </p>
              <p className="text-sm">
                Received the Sacrament of
              </p>
              <p className="my-3 text-lg font-bold text-emerald-800">
                {selectedRecord.sacrament}
              </p>
              <p className="text-sm">
                {new Date(
                  selectedRecord.date + "T00:00:00"
                ).toLocaleDateString()}
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Certificate No: {selectedRecord.certificateNumber}
              </p>
              <p className="mt-5 text-xs font-bold text-amber-700">
                DEMO CERTIFICATE — NOT AN OFFICIAL DOCUMENT
              </p>
            </div>

            <button
              onClick={() => printCertificate(selectedRecord)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 p-3 text-sm font-semibold text-white"
            >
              <Printer size={17} />
              Print Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
