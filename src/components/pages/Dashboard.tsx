import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Church,
  CreditCard,
  Users,
} from "lucide-react";

const stats = [
  { title: "Registered Members", value: "2,458", note: "+12 this month", icon: Users },
  { title: "Families", value: "684", note: "Across all communities", icon: Church },
  { title: "Monthly Collections", value: "KES 485,200", note: "+8.5% from last month", icon: ArrowUpRight },
  { title: "Monthly Expenses", value: "KES 126,400", note: "Within monthly budget", icon: CreditCard },
];

const activities = [
  { title: "Sunday Mass", detail: "Main Church · 8:00 AM", status: "Completed" },
  { title: "Youth Fellowship", detail: "Parish Hall · 2:00 PM", status: "Upcoming" },
  { title: "Finance Committee Meeting", detail: "Parish Office · 4:00 PM", status: "Upcoming" },
  { title: "Baptism Preparation", detail: "Catechism Room · 10:00 AM", status: "Upcoming" },
];

const transactions = [
  { description: "Sunday Offering", category: "Collections", amount: "+ KES 85,000" },
  { description: "Church Maintenance", category: "Maintenance", amount: "- KES 24,500" },
  { description: "Development Contribution", category: "Contributions", amount: "+ KES 120,000" },
  { description: "Electricity Bill", category: "Utilities", amount: "- KES 8,400" },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Saturday, 12 December 2026</p>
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

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.title}</p>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
                  <Icon size={21} />
                </div>
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-900">
                {stat.value}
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
              <h2 className="font-bold text-slate-900">Recent Transactions</h2>
              <p className="mt-1 text-sm text-slate-500">Sample parish financial activity</p>
            </div>
            <CreditCard className="text-emerald-700" size={22} />
          </div>

          <div className="space-y-4">
            {transactions.map((transaction) => (
              <div key={transaction.description} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{transaction.description}</p>
                  <p className="mt-1 text-xs text-slate-500">{transaction.category}</p>
                </div>
                <p className={`whitespace-nowrap text-sm font-semibold ${
                  transaction.amount.startsWith("+") ? "text-emerald-700" : "text-red-600"
                }`}>
                  {transaction.amount}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-3">
            <CalendarDays className="text-emerald-700" size={22} />
            <div>
              <h2 className="font-bold text-slate-900">Parish Activities</h2>
              <p className="text-xs text-slate-500">Sample daily schedule</p>
            </div>
          </div>

          <div className="space-y-5">
            {activities.map((activity) => (
              <div key={activity.title} className="border-l-2 border-emerald-600 pl-4">
                <p className="text-sm font-semibold text-slate-800">{activity.title}</p>
                <p className="mt-1 text-xs text-slate-500">{activity.detail}</p>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs ${
                  activity.status === "Completed"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}>
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="rounded-2xl bg-emerald-950 p-6 text-white">
        <div className="flex items-center gap-3">
          <ArrowDownRight className="text-emerald-300" size={25} />
          <div>
            <h2 className="font-semibold">Demo Dashboard</h2>
            <p className="mt-1 text-sm text-emerald-100/70">
              All figures and activities displayed here are sample data.
              They are not connected to the parish database.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
