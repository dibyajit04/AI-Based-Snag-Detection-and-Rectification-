import os
from pathlib import Path
from urllib.parse import quote_plus

from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _required_environment_variable(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


class Settings:
    def __init__(self) -> None:
        self.DATABASE_USER = _required_environment_variable("DATABASE_USER")
        self.DATABASE_PASSWORD = _required_environment_variable("DATABASE_PASSWORD")
        self.DATABASE_HOST = _required_environment_variable("DATABASE_HOST")
        self.DATABASE_PORT = _required_environment_variable("DATABASE_PORT")
        self.DATABASE_NAME = _required_environment_variable("DATABASE_NAME")

        self.DATABASE_URL = (
            f"postgresql+psycopg://{self.DATABASE_USER}:"
            f"{quote_plus(self.DATABASE_PASSWORD)}@"
            f"{self.DATABASE_HOST}:{self.DATABASE_PORT}/"
            f"{self.DATABASE_NAME}"
        )

settings = Settings()
