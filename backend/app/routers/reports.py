import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.report import Report
from app.schemas.report import ReportCreate, ReportResponse
from app.services.report_generator import generate_report

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.post("/generate", response_model=ReportResponse, status_code=201)
def create_report(report_data: ReportCreate, db: Session = Depends(get_db)):
    """Generate a new report."""
    # Convert device_types list to comma-separated string
    device_types_str = None
    if report_data.device_types:
        device_types_str = ",".join(report_data.device_types)

    # Create report record
    db_report = Report(
        title=report_data.title,
        report_type=report_data.report_type,
        format=report_data.format,
        date_from=report_data.date_from,
        date_to=report_data.date_to,
        device_types=device_types_str,
        status="GENERATING"
    )

    db.add(db_report)
    db.commit()
    db.refresh(db_report)

    # Generate report file
    try:
        filepath = generate_report(db_report, db)
        db_report.file_path = filepath
        db_report.status = "COMPLETED"
        db.commit()
        db.refresh(db_report)
    except Exception as e:
        db_report.status = "FAILED"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Report generation failed: {str(e)}")

    return db_report


@router.get("", response_model=list[ReportResponse])
def get_reports(db: Session = Depends(get_db)):
    """Get all reports."""
    return db.query(Report).order_by(Report.created_at.desc()).all()


@router.get("/{report_id}/download")
def download_report(report_id: int, db: Session = Depends(get_db)):
    """Download a report file."""
    report = db.query(Report).filter(Report.id == report_id).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    if report.status != "COMPLETED":
        raise HTTPException(status_code=400, detail=f"Report is not ready (status: {report.status})")

    if not report.file_path or not os.path.exists(report.file_path):
        raise HTTPException(status_code=404, detail="Report file not found")

    # Determine media type
    media_type = "application/pdf" if report.format.value == "PDF" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

    # Get filename
    filename = os.path.basename(report.file_path)

    return FileResponse(
        path=report.file_path,
        media_type=media_type,
        filename=filename
    )


@router.delete("/{report_id}")
def delete_report(report_id: int, db: Session = Depends(get_db)):
    """Delete a report and its file."""
    report = db.query(Report).filter(Report.id == report_id).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    # Delete file if exists
    if report.file_path and os.path.exists(report.file_path):
        try:
            os.remove(report.file_path)
        except Exception as e:
            print(f"Failed to delete report file: {e}")

    # Delete database record
    db.delete(report)
    db.commit()

    return {"message": "Report deleted successfully"}
