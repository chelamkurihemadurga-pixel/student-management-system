from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)

import sqlite3
import re

app = Flask(__name__)

CORS(app)

app.config["JWT_SECRET_KEY"] = "secret123"

jwt = JWTManager(app)


# -----------------------------
# DATABASE TABLES
# -----------------------------

def create_tables():

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT
    )
    """)

    cur.execute("""
    CREATE TABLE IF NOT EXISTS students(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE
    )
    """)

    conn.commit()
    conn.close()


create_tables()


# -----------------------------
# REGISTER
# -----------------------------

@app.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    username = data.get("username", "").strip()
    password = data.get("password", "").strip()

    if not username or not password:
        return jsonify({
            "message": "All fields are required"
        }), 400

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        "SELECT * FROM users WHERE username=?",
        (username,)
    )

    existing_user = cur.fetchone()

    if existing_user:
        conn.close()

        return jsonify({
            "message": "Username already exists"
        }), 400

    cur.execute(
        "INSERT INTO users(username,password) VALUES(?,?)",
        (username, password)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "User Registered Successfully"
    })


# -----------------------------
# LOGIN
# -----------------------------

@app.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    username = data.get("username", "").strip()
    password = data.get("password", "").strip()

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        "SELECT * FROM users WHERE username=? AND password=?",
        (username, password)
    )

    user = cur.fetchone()

    conn.close()

    if user:

        token = create_access_token(
            identity=username
        )

        return jsonify({
            "token": token
        })

    return jsonify({
        "message": "Invalid Credentials"
    }), 401


# -----------------------------
# DASHBOARD
# -----------------------------

@app.route("/dashboard", methods=["GET"])
@jwt_required()
def dashboard():

    current_user = get_jwt_identity()

    return jsonify({
        "message": f"Welcome {current_user}"
    })


# -----------------------------
# ADD STUDENT
# -----------------------------

@app.route("/add_student", methods=["POST"])
@jwt_required()
def add_student():

    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip()

    if not name:
        return jsonify({
            "message": "Name is required"
        }), 400

    if not email:
        return jsonify({
            "message": "Email is required"
        }), 400

    email_regex = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"

    if not re.match(email_regex, email):
        return jsonify({
            "message": "Invalid Email Format"
        }), 400

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        "SELECT * FROM students WHERE email=?",
        (email,)
    )

    existing = cur.fetchone()

    if existing:
        conn.close()

        return jsonify({
            "message": "Email already exists"
        }), 400

    cur.execute(
        "INSERT INTO students(name,email) VALUES(?,?)",
        (name, email)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Student Added Successfully"
    })


# -----------------------------
# FETCH STUDENTS
# -----------------------------

@app.route("/fetch_students", methods=["GET"])
@jwt_required()
def get_students():

    page = int(request.args.get("page", 1))
    limit = int(request.args.get("limit", 5))
    search = request.args.get("search", "")
    sort = request.args.get("sort", "asc")

    offset = (page - 1) * limit

    order = "ASC"

    if sort == "desc":
        order = "DESC"

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        """
        SELECT COUNT(*)
        FROM students
        WHERE name LIKE ?
        """,
        ("%" + search + "%",)
    )

    total = cur.fetchone()[0]

    query = f"""
    SELECT *
    FROM students
    WHERE name LIKE ?
    ORDER BY name {order}
    LIMIT ? OFFSET ?
    """

    cur.execute(
        query,
        (
            "%" + search + "%",
            limit,
            offset
        )
    )

    students = cur.fetchall()

    conn.close()

    student_list = []

    for s in students:

        student_list.append({
            "id": s[0],
            "name": s[1],
            "email": s[2]
        })

    return jsonify({
        "students": student_list,
        "total": total,
        "page": page,
        "limit": limit
    })


# -----------------------------
# UPDATE STUDENT
# -----------------------------

@app.route("/update_student/<int:id>", methods=["PUT"])
@jwt_required()
def update_student(id):

    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip()

    if not name:
        return jsonify({
            "message": "Name is required"
        }), 400

    if not email:
        return jsonify({
            "message": "Email is required"
        }), 400

    email_regex = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"

    if not re.match(email_regex, email):
        return jsonify({
            "message": "Invalid Email Format"
        }), 400

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        """
        SELECT * FROM students
        WHERE email=? AND id!=?
        """,
        (email, id)
    )

    existing = cur.fetchone()

    if existing:
        conn.close()

        return jsonify({
            "message": "Email already exists"
        }), 400

    cur.execute(
        """
        UPDATE students
        SET name=?, email=?
        WHERE id=?
        """,
        (name, email, id)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Student Updated Successfully"
    })


# -----------------------------
# DELETE STUDENT
# -----------------------------

@app.route("/delete_student/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_student(id):

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        "DELETE FROM students WHERE id=?",
        (id,)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Student Deleted Successfully"
    })


# -----------------------------
# SEARCH STUDENT
# -----------------------------

@app.route("/search/<name>", methods=["GET"])
@jwt_required()
def search(name):

    conn = sqlite3.connect("students.db")
    cur = conn.cursor()

    cur.execute(
        "SELECT * FROM students WHERE name LIKE ?",
        ("%" + name + "%",)
    )

    students = cur.fetchall()

    conn.close()

    result = []

    for student in students:

        result.append({
            "id": student[0],
            "name": student[1],
            "email": student[2]
        })

    return jsonify(result)


# -----------------------------
# RUN APP
# -----------------------------

if __name__ == "__main__":
    app.run(debug=True)