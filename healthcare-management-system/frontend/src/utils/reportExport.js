// Convert a value into a CSV field
function escapeCSV(value) {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

// Export the currently generated report
export function exportReport(report) {
  const rows = [];

  rows.push(["Healthcare Management System Report"]);

  rows.push(["Clinic", report.scope.clinic_name]);

  rows.push(["Start Date", report.period.start_date]);

  rows.push(["End Date", report.period.end_date]);

  rows.push(["Exported At", new Date().toISOString()]);

  rows.push([]);

  // Summary
  rows.push(["SUMMARY"]);

  rows.push(["Metric", "Value"]);

  rows.push(["Total Appointments", report.summary.total]);

  rows.push(["Pending Appointments", report.summary.pending]);

  rows.push(["Confirmed Appointments", report.summary.confirmed]);

  rows.push(["Completed Appointments", report.summary.completed]);

  rows.push(["Cancelled Appointments", report.summary.cancelled]);

  rows.push(["No Shows", report.summary.no_show]);

  rows.push(["Cancellation Rate (%)", report.summary.cancellation_rate]);

  rows.push(["Account Registrations", report.summary.registrations]);

  rows.push(["Successful Login Events", report.summary.successful_logins]);

  rows.push([
    "User Activity Scope",
    report.scope.clinic_id
      ? "Clinic-assigned accounts and clinic-attributed logins"
      : "All system accounts",
  ]);

  rows.push([]);

  function appendSection(title, records, labelKey) {
    rows.push([title]);

    rows.push([
      "Name / Date",
      "Total",
      "Pending",
      "Confirmed",
      "Completed",
      "Cancelled",
      "No Show",
    ]);

    for (const record of records) {
      rows.push([
        record[labelKey],
        record.total,
        record.pending,
        record.confirmed,
        record.completed,
        record.cancelled,
        record.no_show,
      ]);
    }

    rows.push([]);
  }

  appendSection("DAILY APPOINTMENT ACTIVITY", report.dailyActivity, "date");

  appendSection("SERVICE DEMAND", report.serviceDemand, "name");

  appendSection("DOCTOR ACTIVITY", report.doctorActivity, "name");

  appendSection("CLINIC ACTIVITY", report.clinicActivity, "name");

  const csv = rows.map((row) => row.map(escapeCSV).join(",")).join("\r\n");

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    `healthcare-report-${report.period.start_date}` +
    `-to-${report.period.end_date}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
