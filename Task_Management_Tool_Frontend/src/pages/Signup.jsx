import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Mail, Lock, Eye, EyeOff, ShieldCheck, AlertCircle,
    Loader2, User, Calendar, CheckCircle2
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import loginImage from "../assets/loginimage.png";

export default function Signup() {
    const { register } = useAuth(); 
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        dateOfBirth: "",
        password: "",
        confirmPassword: "",
    });
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const update = (field) => (e) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

    // simple client-side validation
    const validate = () => {
        if (!form.firstName.trim() || !form.lastName.trim())
            return "First name and last name are required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
            return "Please enter a valid email address.";
        if (!form.dateOfBirth) return "Please enter your date of birth.";
        const age = (Date.now() - new Date(form.dateOfBirth)) / 3.15576e10;
        if (age < 13) return "You must be at least 13 years old.";
        if (form.password.length < 6)
            return "Password must be at least 6 characters.";
        if (form.password !== form.confirmPassword)
            return "Passwords do not match.";
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        const validationError = validate();
        if (validationError) return setError(validationError);

        setIsLoading(true);
        try {
            await register({
                firstName: form.firstName,
                lastName: form.lastName,
                email: form.email,
                password: form.password,
                confirmPassword: form.confirmPassword,
                dateOfBirth: new Date(form.dateOfBirth).toISOString(),
            });
            // auto-route to login with a success hint
            navigate("/login", { state: { registered: true, email: form.email } });
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2 font-sans bg-[#F8F9FA]">
            {/* LEFT – branding */}
            <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
                <img src={loginImage} alt="Workspace"
                    className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 bg-gradient-to-b from-black/60 via-transparent to-black/60" />
                <div className="relative z-10 flex items-center gap-3 text-white">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/10">
                        <ShieldCheck size={22} />
                    </div>
                    <span className="text-xl font-bold tracking-tight">TaskFlow</span>
                </div>
                <div className="relative z-10 max-w-[400px] text-white mb-20">
                    <h1 className="text-[42px] font-extrabold leading-[1.1] mb-5">
                        Get started <br /> in seconds.
                    </h1>
                    <p className="text-white/90 text-lg leading-relaxed">
                        Create your account and start managing your team's tasks with clarity.
                    </p>
                </div>
                <p className="relative z-10 text-sm text-white/70 font-medium">
                    © 2025 TaskFlow. All rights reserved.
                </p>
            </div>

            {/* RIGHT – form */}
            <div className="flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
                <div className="w-full max-w-[460px] py-8">
                    <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
                        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                            <ShieldCheck size={22} />
                        </div>
                        <span className="text-xl font-bold text-slate-900">TaskFlow</span>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-[32px] font-bold text-slate-900 mb-2 tracking-tight">
                            Create your account
                        </h2>
                        <p className="text-slate-500 text-[15px]">
                            It only takes a minute to get started
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
                            <AlertCircle size={16} className="flex-shrink-0" /> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* First + Last name */}
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="First Name" icon={<User size={18} />}>
                                <input
                                    type="text"
                                    required
                                    value={form.firstName}
                                    onChange={update("firstName")}
                                    placeholder="John"
                                    className="input"
                                />
                            </Field>
                            <Field label="Last Name" icon={<User size={18} />}>
                                <input
                                    type="text"
                                    required
                                    value={form.lastName}
                                    onChange={update("lastName")}
                                    placeholder="Doe"
                                    className="input"
                                />
                            </Field>
                        </div>

                        {/* Email */}
                        <Field label="Email" icon={<Mail size={18} />}>
                            <input
                                type="email"
                                required
                                value={form.email}
                                onChange={update("email")}
                                placeholder="you@example.com"
                                className="input"
                            />
                        </Field>

                        {/* DOB */}
                        <Field label="Date of Birth" icon={<Calendar size={18} />}>
                            <input
                                type="date"
                                required
                                max={new Date().toISOString().split("T")[0]}
                                value={form.dateOfBirth}
                                onChange={update("dateOfBirth")}
                                className="input"
                            />
                        </Field>

                        {/* Password */}
                        <Field label="Password" icon={<Lock size={18} />}>
                            <input
                                type={showPass ? "text" : "password"}
                                required
                                value={form.password}
                                onChange={update("password")}
                                placeholder="••••••••"
                                className="input pr-12"
                            />
                            <TogglePass show={showPass} onClick={() => setShowPass(!showPass)} />
                        </Field>

                        {/* Confirm Password */}
                        <Field label="Confirm Password" icon={<Lock size={18} />}>
                            <input
                                type={showConfirm ? "text" : "password"}
                                required
                                value={form.confirmPassword}
                                onChange={update("confirmPassword")}
                                placeholder="••••••••"
                                className="input pr-12"
                            />
                            <TogglePass show={showConfirm} onClick={() => setShowConfirm(!showConfirm)} />
                        </Field>

                        {form.password &&
                            form.confirmPassword &&
                            form.password === form.confirmPassword && (
                                <p className="flex items-center gap-1.5 text-xs text-emerald-600">
                                    <CheckCircle2 size={14} /> Passwords match
                                </p>
                            )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white font-semibold py-3 rounded-xl transition-all shadow-[0_4px_14px_rgba(0,0,0,0.25)] active:scale-[0.98] mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" /> Creating account...
                                </>
                            ) : (
                                "Create Account"
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm text-slate-500 mt-6">
                        Already have an account?{" "}
                        <Link to="/login" className="text-slate-900 font-semibold hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>

            {/* scoped styles for the reusable .input class */}
            <style>{`
        .input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 0.75rem;
          font-size: 15px;
          transition: all .15s;
        }
        .input:focus {
          outline: none;
          border-color: transparent;
          box-shadow: 0 0 0 2px #0f172a;
        }
      `}</style>
        </div>
    );
}

/* ---------- helper components ---------- */
function Field({ label, icon, children }) {
    return (
        <div>
            <label className="text-[13px] font-semibold text-slate-700 mb-1.5 block">
                {label}
            </label>
            <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    {icon}
                </span>
                {children}
            </div>
        </div>
    );
}

function TogglePass({ show, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
    );
}