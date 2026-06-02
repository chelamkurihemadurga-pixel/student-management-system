import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";
import {
    add_student,
    fetch_students,
    delete_student,
    update_student
} from "../services/api";

import { toast } from "react-toastify";

function Dashboard() {

    const [students, setStudents] = useState([]);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const [editId, setEditId] = useState(null);

    const [loading, setLoading] = useState(false);
    const [tableLoading, setTableLoading] = useState(false);

    const [page, setPage] = useState(1);
    const limit = 5;

    const [totalPages, setTotalPages] = useState(1);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [sort, setSort] = useState("asc");

    const navigate = useNavigate();

    // ---------------- VALIDATION ----------------

    const validateForm = () => {

        if (!name.trim()) {
            toast.warning("Name is required");
            return false;
        }

        if (!email.trim()) {
            toast.warning("Email is required");
            return false;
        }

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            toast.warning("Invalid Email");
            return false;
        }

        return true;
    };

    // ---------------- FETCH STUDENTS ----------------

    useEffect(() => {
        loadStudents();
    }, [page, debouncedSearch, sort]);

    // ---------------- DEBOUNCE SEARCH ----------------

    useEffect(() => {

        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);

        return () => clearTimeout(timer);

    }, [search]);

    const loadStudents = async () => {

        setTableLoading(true);

        try {

            const res = await fetch_students(
                page,
                limit,
                debouncedSearch,
                sort
            );

            setStudents(res.data.students);

            setTotalPages(
                Math.ceil(res.data.total / limit)
            );

        } catch {

            toast.error("Failed to load students");

        } finally {

            setTableLoading(false);
        }
    };

    // ---------------- ADD ----------------

    const addStudent = async () => {

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {

            await add_student({
                name,
                email
            });

            toast.success("Student Added");

            setName("");
            setEmail("");

            loadStudents();

        } catch {

            toast.error("Error adding student");

        } finally {

            setLoading(false);
        }
    };

    // ---------------- EDIT ----------------

    const editStudent = (student) => {

        setName(student.name);
        setEmail(student.email);

        setEditId(student.id);
    };

    // ---------------- UPDATE ----------------

    const updateStudent = async () => {

        if (!validateForm()) {
            return;
        }

        try {

            await update_student(editId, {
                name,
                email
            });

            toast.success("Student Updated");

            setName("");
            setEmail("");

            setEditId(null);

            loadStudents();

        } catch {

            toast.error("Update failed");
        }
    };

    // ---------------- DELETE ----------------

    const deleteStudent = async (id) => {

        if (!window.confirm("Delete student?")) {
            return;
        }

        try {

            await delete_student(id);

            toast.success("Student Deleted");

            loadStudents();

        } catch {

            toast.error("Delete failed");
        }
    };

    // ---------------- LOGOUT ----------------

    const logout = () => {

        localStorage.removeItem("token");

        navigate("/login");
    };

    return (
        <div className="dashboard-container">

            <h2>Dashboard</h2>

            <button onClick={logout}>
                Logout
            </button>

            <br /><br />
        <div className="add-student-form">
            <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={(e) =>
                    setName(
                        e.target.value.replace(/^\s+/, "")
                    )
                }
            />

            <br />

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) =>
                    setEmail(e.target.value)
                }
            />

            <br />

            {
                editId ? (
                    <button onClick={updateStudent}>
                        Update
                    </button>
                ) : (
                    <button
                        onClick={addStudent}
                        disabled={loading}
                    >
                        {
                            loading
                                ? "Adding..."
                                : "Add Student"
                        }
                    </button>
                )
            }
            </div>
            <hr />
            <div className="search-box">
            <input
                type="text"
                placeholder="Search Student"
                value={search}
                onChange={(e) =>
                    setSearch(e.target.value)
                }
            />

            <select
                value={sort}
                onChange={(e) =>
                    setSort(e.target.value)
                }
            >
                <option value="asc">
                    Name A-Z
                </option>

                <option value="desc">
                    Name Z-A
                </option>
            </select>
                </div>
            <br /><br />

            {
                tableLoading ? (

                    <p>Loading...</p>

                ) : (

                    <table border="1">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Edit</th>
                                <th>Delete</th>
                            </tr>
                        </thead>

                        <tbody>

                            {
                                students.length === 0 ? (

                                    <tr>
                                        <td colSpan="4">
                                            No Students Found
                                        </td>
                                    </tr>

                                ) : (

                                    students.map((student) => (

                                        <tr key={student.id}>

                                            <td>
                                                {student.name}
                                            </td>

                                            <td>
                                                {student.email}
                                            </td>

                                            <td>
                                                <button
                                                    onClick={() =>
                                                        editStudent(student)
                                                    }
                                                >
                                                    Edit
                                                </button>
                                            </td>

                                            <td>
                                                <button
                                                    onClick={() =>
                                                        deleteStudent(student.id)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </td>

                                        </tr>

                                    ))
                                )
                            }

                        </tbody>

                    </table>
                )
            }

            <br />

            <div>

                {
                    Array.from(
                        { length: totalPages },
                        (_, i) => (
                            <button
                                key={i}
                                onClick={() =>
                                    setPage(i + 1)
                                }
                            >
                                {i + 1}
                            </button>
                        )
                    )
                }

            </div>

        </div>
    );
}

export default Dashboard;