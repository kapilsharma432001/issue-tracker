import { useNavigate } from "react-router";

interface LoginProps{
    onLogin: () => void;
}

function Login({ onLogin }: LoginProps){
    const navigate = useNavigate();

    function handleLogin(){
        onLogin();
        navigate("/", {replace: true})
    }

    return (
        <main>
            <h1>Login</h1>
            <button onClick={handleLogin}>Demo Login</button>
        </main>
    );
}

export default Login;