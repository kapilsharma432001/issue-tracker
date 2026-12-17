import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";

import { loginUser } from "../api/auth";
import type { User } from "../types/user";

interface loginProps {
    onLogin: (user: User) => void;
}


function Login( {onLogin}: loginProps){
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if(loading) return;

        setLoading(true);
        setError("");
        
        try{
            const user = await loginUser(email, password);

            onLogin(user);
            navigate("/", {replace: true});
        } catch(error){
            setError(
                error instanceof Error ? error.message : "Login Failed"
            );
        } finally{
            setLoading(false);
        }
    }

    return (
        <main>
            <h1>Login</h1>
            <form onSubmit={handleLogin}>
                <label htmlFor="email">Email</label>
                <input id="email" 
                       type="email" 
                       value={email} 
                       onChange={event => setEmail(event.target.value)}
                       autoComplete="email"
                       required
                />

                <label htmlFor="password">Password</label>
                <input id="password"
                       type="password"
                       value={password}
                       onChange={event => setPassword(event.target.value)}
                       autoComplete="current-password"
                       required
                       />
                <button type="submit" disabled={loading}>
                    {loading ? "Logging in...": "Login"}
                </button>

                {error && <p role="alert">{error}</p>}
            </form>
        </main>
    )
}

export default Login;