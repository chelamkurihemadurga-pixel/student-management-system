from functools import wraps
from flask import request, jsonify
import jwt

SECRET_KEY = "your_secret_key"

def token_required(f):

    @wraps(f)
    def decorated(*args, **kwargs):

        token = None

        # Read token from headers
        if "Authorization" in request.headers:
            token = request.headers["Authorization"]

        if not token:
            return jsonify({"message": "Token missing"}), 401

        try:
            # Remove Bearer word
            token = token.split(" ")[1]

            # Decode token
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])

        except:
            return jsonify({"message": "Invalid token"}), 401

        return f(*args, **kwargs)

    return decorated