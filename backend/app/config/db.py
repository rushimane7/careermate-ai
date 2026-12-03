import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

def get_db_connection():
    config = {
        "host": os.getenv("DB_HOST", "127.0.0.1"),
        "port": int(os.getenv("DB_PORT", 3306)),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", ""),
        "database": os.getenv("DB_NAME", "careermate_ai"),
        "cursorclass": pymysql.cursors.DictCursor
    }

    # TiDB Cloud साठी सुरक्षित SSL कनेक्शन चालू करणे
    if os.getenv("DB_SSL", "false").lower() == "true":
        config["ssl_verify_cert"] = True
        config["ssl_verify_identity"] = True

    return pymysql.connect(**config)
