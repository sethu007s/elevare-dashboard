from fastapi import FastAPI, Request
from datetime import datetime
from pydantic import BaseModel
from snap_utils import snap_to_working_hour  # from the previous code block

app = FastAPI()

class SnapRequest(BaseModel):
    datetime_str: str  # ISO string from frontend
    calendar_json: dict
    project_hours: tuple = (8, 17)

@app.post("/snap-time")
async def snap_time(req: SnapRequest):
    try:
        dt = datetime.fromisoformat(req.datetime_str)
        snapped = snap_to_working_hour(dt, req.calendar_json, req.project_hours)
        return {"snapped": snapped.isoformat()}
    except Exception as e:
        return {"error": str(e)}
