import argparse
import logging
import subprocess
import threading
import time
from collections.abc import Callable

logger = logging.getLogger(__name__)


class WindowsSerialReader:
    """
    Reads newline-delimited serial messages using Windows .NET SerialPort.
    Does not require PySerial or internet access.
    """

    POWERSHELL_SCRIPT = r"""
$ErrorActionPreference = 'Stop'

$port = [System.IO.Ports.SerialPort]::new(
    $env:ARDUINO_PORT,
    [int]$env:ARDUINO_BAUD,
    [System.IO.Ports.Parity]::None,
    8,
    [System.IO.Ports.StopBits]::One
)

$port.NewLine = "`n"
$port.ReadTimeout = 1000

try {
    $port.Open()

    while ($port.IsOpen) {
        try {
            $line = $port.ReadLine()

            if (-not [string]::IsNullOrWhiteSpace($line)) {
                [Console]::Out.WriteLine($line)
                [Console]::Out.Flush()
            }
        }
        catch [System.TimeoutException] {
            continue
        }
    }
}
finally {
    if ($port.IsOpen) {
        $port.Close()
    }
}
"""

    def __init__(
        self,
        port: str,
        baud_rate: int,
        on_message: Callable[[str], None],
    ):
        if not port.upper().startswith("COM"):
            raise ValueError("Invalid Windows serial port")

        if not port[3:].isdigit():
            raise ValueError("Invalid Windows serial port number")

        if baud_rate <= 0:
            raise ValueError("Baud rate must be positive")

        self.port = port.upper()
        self.baud_rate = baud_rate
        self.on_message = on_message

        self._process = None
        self._thread = None
        self._stop_event = threading.Event()
        self._lock = threading.Lock()

    def start(self):
        with self._lock:
            if self._thread and self._thread.is_alive():
                raise RuntimeError("Serial reader is already running")

            self._stop_event.clear()

            import os

            environment = os.environ.copy()
            environment["ARDUINO_PORT"] = self.port
            environment["ARDUINO_BAUD"] = str(self.baud_rate)

            self._process = subprocess.Popen(
                [
                    "powershell.exe",
                    "-NoLogo",
                    "-NoProfile",
                    "-NonInteractive",
                    "-Command",
                    self.POWERSHELL_SCRIPT,
                ],
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
                stdin=subprocess.DEVNULL,
                text=True,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
                env=environment,
            )

            self._thread = threading.Thread(
                target=self._read_loop,
                name=f"SerialReader-{self.port}",
                daemon=True,
            )

            self._thread.start()

    def _read_loop(self):
        try:
            if self._process is None or self._process.stdout is None:
                return

            for line in self._process.stdout:
                if self._stop_event.is_set():
                    break

                message = line.strip()

                if not message:
                    continue

                try:
                    self.on_message(message)
                except Exception:
                    logger.exception("Error processing serial message")

        except Exception:
            logger.exception("Serial reader failed")

    def stop(self):
        self._stop_event.set()

        with self._lock:
            process = self._process
            thread = self._thread

        if process and process.poll() is None:
            process.terminate()

            try:
                process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=3)

        if thread and thread.is_alive():
            thread.join(timeout=3)

        with self._lock:
            if self._process is process:
                self._process = None

            if self._thread is thread:
                self._thread = None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", default="COM3")
    parser.add_argument("--baud", type=int, default=9600)
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO)

    reader = WindowsSerialReader(
        port=args.port,
        baud_rate=args.baud,
        on_message=lambda message: print(
            f"ARDUINO RECEIVED: {message}",
            flush=True,
        ),
    )

    try:
        reader.start()
        print(f"Listening on {args.port} at {args.baud} baud...")
        while True:
            time.sleep(0.5)

    except KeyboardInterrupt:
        print("\nStopping serial reader...")

    finally:
        reader.stop()
        print("Serial reader stopped.")


if __name__ == "__main__":
    main()
