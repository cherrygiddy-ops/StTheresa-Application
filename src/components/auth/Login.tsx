import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Church, LockKeyhole, UserRound, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/Store/AuthStore";

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
      navigate("/dashboard");
    } catch {
      setError("Please enter your username and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      <div className="hidden lg:flex flex-col justify-between bg-emerald-950 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/10 p-3">
            <Church size={34} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">St Theresa Parish</h1>
            <p className="text-sm text-emerald-200">Parish Management System</p>
          </div>
        </div>

        <div className="max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-emerald-300">
            Welcome
          </p>
          <h2 className="text-5xl font-bold leading-tight">
            Serving our parish through better management.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-emerald-100/70">
            A central place to manage parish membership, sacraments,
            activities and financial records.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-emerald-200/60">
          <ShieldCheck size={17} />
          Parish administration portal
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-emerald-900 p-3 text-white">
              <Church size={28} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">St Theresa Parish</h1>
              <p className="text-sm text-slate-500">Management System</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Welcome back</h2>
            <p className="mt-2 text-slate-500">
              Sign in to access the parish administration portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Username
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 focus-within:border-emerald-600">
                <UserRound size={18} className="text-slate-400" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="h-12 w-full bg-transparent px-3 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 focus-within:border-emerald-600">
                <LockKeyhole size={18} className="text-slate-400" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full bg-transparent px-3 text-sm outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-xl bg-emerald-800 font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            St Theresa Catholic Parish · Demo Environment
          </p>
        </div>
      </div>
    </div>
  );
}
