from app.database.connection import engine

try:
    with engine.connect() as connection:
        print("PostgreSQL connected successfully!")
        print("Database connection is working.")

except Exception as e:
    print("Database connection failed:")
    print(e)