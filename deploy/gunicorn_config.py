# backend/gunicorn_config.py

import multiprocessing

bind = "0.0.0.0:5000"
workers = multiprocessing.cpu_count() * 2 + 1
worker_class = "gevent"
timeout = 120
keepalive = 5
accesslog = "gunicorn-access.log"
errorlog = "gunicorn-error.log"
loglevel = "info"
preload_app = True
