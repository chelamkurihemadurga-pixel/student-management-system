import { useState } from 'react';
import { registeruser } from '../services/api';
import { useNavigate } from 'react-router-dom';

function Register() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleregister = async () => {

        if (username.trim() === "" || password.trim() === "") {
            alert("Username and Password required");
            return;
        }

        try {
            await registeruser({ username, password });

            alert("Registered Successfully");

            navigate("/login");
        }
        catch (err) {
            alert(
                err.response?.data?.message ||
                "Registration Failed"
            );
        }
    };

    return (
        <div className='register-form'>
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

            <button onClick={handleregister}>
                Register
            </button>
        </div>
    );
}

export default Register;