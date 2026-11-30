import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login({ username, password });
            navigate("/", { replace: true });
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to log in. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
            <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-8 shadow">
                <h1 className="mb-2 text-2xl font-bold text-gray-800">Log in</h1>
                <p className="mb-6 text-sm text-gray-500">Sign in to manage your furniture inventory.</p>

                {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

                <label className="mb-1 block text-sm font-medium" htmlFor="username">Username</label>
                <input
                    id="username"
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="mb-4 w-full rounded-lg border p-3"
                    required
                />

                <label className="mb-1 block text-sm font-medium" htmlFor="password">Password</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="mb-6 w-full rounded-lg border p-3"
                    required
                />

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {submitting ? "Logging in..." : "Log in"}
                </button>

                <p className="mt-5 text-center text-sm text-gray-600">
                    New here? <Link to="/signup" className="font-semibold text-blue-600">Create an account</Link>
                </p>
            </form>
        </main>
    );
}

export default Login;
