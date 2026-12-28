import React, { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Log in or sign up — DigiSeller Mart" },
      { name: "description", content: "Log in or create a DigiSeller Mart account to buy, download and sell digital products." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { mode?: "login" | "signup" } => {
    const m = search["mode"];
    return m === "login" || m === "signup" ? { mode: m } : {};
  },
  component: AuthPage,
});

export function AuthPage() {
  const navigate = useNavigate();
  const { mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "verify_otp">(
    initialMode === "signup" ? "signup" : "signin",
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  // Form Fields (Required: Name, Phone, Email, Password | Optional: Business Name, Website)
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // Handle Sign Up + Send OTP
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (!fullName || !phone || !email || !password) {
      setErrorMsg("Name, Phone Number, Email aur Password bharna zaroori hai.");
      return;
    }

    setLoading(true);
    try {
      const formattedPhone = phone.startsWith("+") ? phone : `+91${phone.trim()}`;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        phone: formattedPhone,
        options: {
          data: {
            full_name: fullName,
            business_name: businessName || null,
            website_url: websiteUrl || null,
            phone: formattedPhone,
          },
        },
      });

      if (error) throw error;

      // Save in profiles table if session is immediately active
      if (data.user && data.session) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          display_name: fullName.trim() || null,
        });
      }

      setInfoMsg("Aapke Phone/Email par OTP code bhej diya gaya hai! Niche OTP enter karein.");
      setMode("verify_otp");
    } catch (err: any) {
      setErrorMsg(err.message || "Sign up mein error aaya.");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP Code
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const formattedPhone = phone.startsWith("+") ? phone : `+91${phone.trim()}`;

      // Try email OTP first, fallback to SMS OTP
      let { error } = await supabase.auth.verifyOtp({
        email,
        token: otpCode,
        type: "signup",
      });

      if (error) {
        const smsRes = await supabase.auth.verifyOtp({
          phone: formattedPhone,
          token: otpCode,
          type: "sms",
        });
        if (smsRes.error) throw smsRes.error;
      }

      navigate({ to: "/" });
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid OTP. Kripya dobara check karein.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Sign In
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      navigate({ to: "/" });
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid Email ya Password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === "signin" && "Welcome Back to DigiSeller Mart"}
            {mode === "signup" && "Create Buyer / Seller Account"}
            {mode === "verify_otp" && "Verify Your OTP"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === "signup"
              ? "Khareedne, bechne aur purane products resell karne ke liye account banayein"
              : "Apne digital vault aur seller dashboard ko access karein"}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm">
            {infoMsg}
          </div>
        )}

        {mode === "signin" && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
            <p className="text-center text-sm text-slate-600 mt-4">
              Account nahi hai?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="text-blue-600 font-semibold hover:underline"
              >
                Create Account
              </button>
            </p>
          </form>
        )}

        {mode === "signup" && (
          <form onSubmit={handleSignUp} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Full Name (Required) *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Pradeep Chaudhary"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Business Name (Optional)
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Nexus Digital"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                  Website / Portfolio (Optional)
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yoursite.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Phone Number (OTP Verification) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition mt-2"
            >
              {loading ? "Sending OTP..." : "Send OTP & Create Account"}
            </button>

            <p className="text-center text-sm text-slate-600 mt-3">
              Pehle se account hai?{" "}
              <button
                type="button"
                onClick={() => setMode("signin")}
                className="text-blue-600 font-semibold hover:underline"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {mode === "verify_otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Enter 6-Digit OTP sent to {phone} / {email}
              </label>
              <input
                type="text"
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full text-center tracking-widest text-lg font-bold rounded-xl border border-slate-300 px-3.5 py-2.5"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-xl transition"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
            <button
              type="button"
              onClick={() => navigate({ to: "/" })}
              className="w-full text-xs text-slate-500 hover:underline text-center block"
            >
              Skip for now & go to Marketplace
            </button>
          </form>
        )}
      </div>
    </div>
  );
}