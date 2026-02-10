import os
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.report import Report, ReportFormat
from app.models.telemetry import TelemetryEvent, EventType
from app.models.device import Device, DeviceType


def generate_pdf_report(report: Report, db: Session) -> str:
    """Generate a PDF report."""
    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import letter, A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
        from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
        from reportlab.lib.enums import TA_CENTER, TA_LEFT
    except ImportError:
        raise Exception("reportlab not installed")

    # Create reports directory if not exists
    reports_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "reports")
    os.makedirs(reports_dir, exist_ok=True)

    # Generate filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"report_{report.id}_{timestamp}.pdf"
    filepath = os.path.join(reports_dir, filename)

    # Create PDF
    doc = SimpleDocTemplate(filepath, pagesize=letter)
    story = []
    styles = getSampleStyleSheet()

    # Title page
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1a237e'),
        spaceAfter=30,
        alignment=TA_CENTER
    )

    story.append(Paragraph(report.title, title_style))
    story.append(Spacer(1, 0.2 * inch))

    # Report info
    info_style = styles['Normal']
    story.append(Paragraph(f"<b>Report Type:</b> {report.report_type.value}", info_style))
    story.append(Paragraph(f"<b>Date Range:</b> {report.date_from.strftime('%Y-%m-%d')} to {report.date_to.strftime('%Y-%m-%d')}", info_style))
    story.append(Paragraph(f"<b>Generated:</b> {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC", info_style))
    story.append(Spacer(1, 0.3 * inch))

    # Summary section
    story.append(Paragraph("<b>Summary</b>", styles['Heading2']))

    # Query events in date range
    events = db.query(TelemetryEvent).filter(
        TelemetryEvent.timestamp >= report.date_from,
        TelemetryEvent.timestamp <= report.date_to
    ).all()

    total_events = len(events)
    critical_count = sum(1 for e in events if e.severity == "critical")
    high_count = sum(1 for e in events if e.severity == "high")
    medium_count = sum(1 for e in events if e.severity == "medium")
    low_count = sum(1 for e in events if e.severity == "low")

    summary_data = [
        ["Metric", "Count"],
        ["Total Events", str(total_events)],
        ["Critical Severity", str(critical_count)],
        ["High Severity", str(high_count)],
        ["Medium Severity", str(medium_count)],
        ["Low Severity", str(low_count)]
    ]

    summary_table = Table(summary_data, colWidths=[3 * inch, 2 * inch])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))

    story.append(summary_table)
    story.append(Spacer(1, 0.3 * inch))

    # Top threats
    story.append(Paragraph("<b>Top Threats</b>", styles['Heading2']))

    threat_events = [e for e in events if e.event_type == EventType.THREAT and e.attack_type]
    attack_types = {}
    for event in threat_events:
        attack_types[event.attack_type] = attack_types.get(event.attack_type, 0) + 1

    top_threats = sorted(attack_types.items(), key=lambda x: x[1], reverse=True)[:10]

    if top_threats:
        threat_data = [["Attack Type", "Count"]]
        threat_data.extend([[attack, str(count)] for attack, count in top_threats])

        threat_table = Table(threat_data, colWidths=[4 * inch, 1.5 * inch])
        threat_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))

        story.append(threat_table)
    else:
        story.append(Paragraph("No threat data available", info_style))

    story.append(Spacer(1, 0.3 * inch))

    # Top Source IPs
    story.append(Paragraph("<b>Top Source IPs</b>", styles['Heading2']))

    source_ips = {}
    for event in events:
        if event.source_ip:
            source_ips[event.source_ip] = source_ips.get(event.source_ip, 0) + 1

    top_sources = sorted(source_ips.items(), key=lambda x: x[1], reverse=True)[:10]

    if top_sources:
        source_data = [["Source IP", "Count"]]
        source_data.extend([[ip, str(count)] for ip, count in top_sources])

        source_table = Table(source_data, colWidths=[4 * inch, 1.5 * inch])
        source_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))

        story.append(source_table)
    else:
        story.append(Paragraph("No source IP data available", info_style))

    # Build PDF
    doc.build(story)

    return filepath


def generate_excel_report(report: Report, db: Session) -> str:
    """Generate an Excel report."""
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Font, PatternFill, Alignment
    except ImportError:
        raise Exception("openpyxl not installed")

    # Create reports directory if not exists
    reports_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "reports")
    os.makedirs(reports_dir, exist_ok=True)

    # Generate filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"report_{report.id}_{timestamp}.xlsx"
    filepath = os.path.join(reports_dir, filename)

    # Create workbook
    wb = Workbook()

    # Sheet 1: Summary
    ws_summary = wb.active
    ws_summary.title = "Summary"

    # Title
    ws_summary["A1"] = report.title
    ws_summary["A1"].font = Font(size=16, bold=True)
    ws_summary["A2"] = f"Report Type: {report.report_type.value}"
    ws_summary["A3"] = f"Date Range: {report.date_from.strftime('%Y-%m-%d')} to {report.date_to.strftime('%Y-%m-%d')}"
    ws_summary["A4"] = f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC"

    # Query events
    events = db.query(TelemetryEvent).filter(
        TelemetryEvent.timestamp >= report.date_from,
        TelemetryEvent.timestamp <= report.date_to
    ).all()

    # Summary stats
    ws_summary["A6"] = "Summary Statistics"
    ws_summary["A6"].font = Font(bold=True)
    ws_summary["A7"] = "Total Events"
    ws_summary["B7"] = len(events)
    ws_summary["A8"] = "Critical Severity"
    ws_summary["B8"] = sum(1 for e in events if e.severity == "critical")
    ws_summary["A9"] = "High Severity"
    ws_summary["B9"] = sum(1 for e in events if e.severity == "high")
    ws_summary["A10"] = "Medium Severity"
    ws_summary["B10"] = sum(1 for e in events if e.severity == "medium")
    ws_summary["A11"] = "Low Severity"
    ws_summary["B11"] = sum(1 for e in events if e.severity == "low")

    # Device info
    devices = db.query(Device).all()
    ws_summary["A13"] = "Device Information"
    ws_summary["A13"].font = Font(bold=True)
    ws_summary["A14"] = "Total Devices"
    ws_summary["B14"] = len(devices)

    for i, device_type in enumerate(DeviceType):
        count = sum(1 for d in devices if d.device_type == device_type)
        ws_summary[f"A{15 + i}"] = f"{device_type.value} Devices"
        ws_summary[f"B{15 + i}"] = count

    # Sheet 2: Events
    ws_events = wb.create_sheet("Events")
    headers = ["ID", "Device ID", "Event Type", "Severity", "Source IP", "Dest IP", "Action", "Timestamp"]
    ws_events.append(headers)

    # Style header
    for cell in ws_events[1]:
        cell.font = Font(bold=True)
        cell.fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
        cell.font = Font(color="FFFFFF", bold=True)

    for event in events[:1000]:  # Limit to 1000 events
        ws_events.append([
            event.id,
            event.device_id,
            event.event_type.value,
            event.severity,
            event.source_ip or "",
            event.dest_ip or "",
            event.action or "",
            event.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        ])

    # Sheet 3: Threat Analysis
    ws_threats = wb.create_sheet("Threat Analysis")
    ws_threats.append(["Attack Type", "Count", "Percentage"])

    # Style header
    for cell in ws_threats[1]:
        cell.font = Font(bold=True)
        cell.fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
        cell.font = Font(color="FFFFFF", bold=True)

    threat_events = [e for e in events if e.event_type == EventType.THREAT and e.attack_type]
    attack_types = {}
    for event in threat_events:
        attack_types[event.attack_type] = attack_types.get(event.attack_type, 0) + 1

    total_threats = len(threat_events)
    for attack_type, count in sorted(attack_types.items(), key=lambda x: x[1], reverse=True):
        percentage = round((count / total_threats * 100), 2) if total_threats > 0 else 0
        ws_threats.append([attack_type, count, f"{percentage}%"])

    # Sheet 4: Device Status
    ws_devices = wb.create_sheet("Device Status")
    ws_devices.append(["Device Name", "Type", "Status", "IP Address"])

    # Style header
    for cell in ws_devices[1]:
        cell.font = Font(bold=True)
        cell.fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
        cell.font = Font(color="FFFFFF", bold=True)

    for device in devices:
        ws_devices.append([
            device.name,
            device.device_type.value,
            device.status.value,
            device.ip_address
        ])

    # Save workbook
    wb.save(filepath)

    return filepath


def generate_report(report: Report, db: Session) -> str:
    """Generate a report based on format."""
    if report.format == ReportFormat.PDF:
        return generate_pdf_report(report, db)
    elif report.format == ReportFormat.EXCEL:
        return generate_excel_report(report, db)
    else:
        raise ValueError(f"Unsupported report format: {report.format}")
