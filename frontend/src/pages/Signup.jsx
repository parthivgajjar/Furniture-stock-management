import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Signup() {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "",
        username: "",
        mobileNumber: "",
        password: ""
    });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {
        setForm((previous) => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await signup(form);
            navigate("/", { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to create your account. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
            <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-8 shadow">
                <h1 className="mb-2 text-2xl font-bold text-gray-800">Create account</h1>
                <p className="mb-6 text-sm text-gray-500">Your inventory will be private to your account.</p>

                {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                <label className="mb-1 block text-sm font-medium" htmlFor="name">Name</label>
                <input
                    id="name"
                    name="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    className="mb-4 w-full rounded-lg border p-3"
                    maxLength={100}
                    required
                />

                <label className="mb-1 block text-sm font-medium" htmlFor="username">Username</label>
                <input
                    id="username"
                    name="username"
                    autoComplete="username"
                    value={form.username}
                    onChange={handleChange}
                    className="mb-1 w-full rounded-lg border p-3"
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_]{3,30}"
                    required
                />
                <p className="mb-4 text-xs text-gray-500">3-30 letters, numbers, or underscores.</p>

                <label className="mb-1 block text-sm font-medium" htmlFor="mobileNumber">Mobile number</label>
                <input
                    id="mobileNumber"
                    name="mobileNumber"
                    type="tel"
                    autoComplete="tel"
                    value={form.mobileNumber}
                    onChange={handleChange}
                    className="mb-4 w-full rounded-lg border p-3"
                    required
                />

                <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    className="mb-2 w-full rounded-lg border p-3"
                    minLength={8}
                    maxLength={128}
                    required
                />
                <p className="mb-6 text-xs text-gray-500">Use at least 8 characters.</p>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {submitting ? "Creating account..." : "Sign up"}
                </button>

                <p className="mt-5 text-center text-sm text-gray-600">
                    Already have an account? <Link to="/login" className="font-semibold text-blue-600">Log in</Link>
                </p>
            </form>
        </main>
    );
}

export default Signup;
