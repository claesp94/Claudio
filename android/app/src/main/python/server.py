import threading

from app import create_app

_thread = None


def start(instance_dir, port):
    global _thread
    if _thread is not None:
        return

    flask_app = create_app(instance_dir=instance_dir)

    def run():
        flask_app.run(host="127.0.0.1", port=port, debug=False, use_reloader=False, threaded=True)

    _thread = threading.Thread(target=run, daemon=True)
    _thread.start()
