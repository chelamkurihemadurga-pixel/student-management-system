import { useState } from 'react';
import { loginuser } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handlelogin = async () => {

        if (username.trim() === "" || password.trim() === "") {
            alert("Username and Password required");
            return;
        }

        try {
            const res = await loginuser({ username, password });

            alert("Login Success");

            localStorage.setItem("token", res.data.token);

            navigate("/dashboard");
        }
        catch (err) {
            alert(
                err.response?.data?.message ||
                "Login Failed"
            );
        }
    };

    return (
        <div className='login-form'>
            <input
                type="text"
                placeholder="Enter Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            /><br/>

            <input
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            /><br/>

            <button onClick={handlelogin}>
                Login
            </button>

            <p>
                Don't have an account?
                <Link to="/register"> Register</Link>
            </p>
        </div>
    );
}

export default Login;