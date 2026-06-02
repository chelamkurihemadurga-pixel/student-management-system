import axios from "../axios";

// AUTH
export const loginuser = (data) => axios.post("/login", data);
export const registeruser = (data) => axios.post("/register", data);

// DASHBOARD
export const fetch_data = () => axios.get("/dashboard");

// STUDENTS
export const fetch_students = (
    page,
    limit,
    search = "",
    sort = "asc"
) =>
    axios.get(
        `/fetch_students?page=${page}&limit=${limit}&search=${search}&sort=${sort}`
    );
export const add_student = (data) =>
    axios.post("/add_student", data);

export const update_student = (id, data) =>
    axios.put(`/update_student/${id}`, data);

export const delete_student = (id) =>
    axios.delete(`/delete_student/${id}`);