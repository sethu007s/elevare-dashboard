import logging
from logging.handlers import RotatingFileHandler

def setup_logger():
    handler = RotatingFileHandler(
        "system.log", maxBytes=2*1024*1024, backupCount=5
    )
    handler.setLevel(logging.INFO)

    logger = logging.getLogger("elevare")
    logger.setLevel(logging.INFO)
    logger.addHandler(handler)

    return logger

logger = setup_logger()
