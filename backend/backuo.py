import shutil
import time

def backup():
    timestamp = time.strftime("%Y%m%d_%H%M%S")
    shutil.copy("academy.db", f"backups/academy_{timestamp}.db")
    print("✔ DB Backup created.")

if __name__ == "__main__":
    backup()
