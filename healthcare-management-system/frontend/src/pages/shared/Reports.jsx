import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

import { exportReport } from "../../utils/reportExport";

const chartColors = {
  primary: "#237a8a",
  pending: "#c47b16",
  confirmed: "#5276b5",
  completed: "#378450",
  cancelled: "#c74d57",
  no_show: "#86939d",
};

function getLocalDate(value) {
  return new Date(new Date(value).getTime() + 330 * 60000)
    .toISOString()
    .slice(0, 10);
}

function getDefaultFilters() {
  const now = new Date();

  const start = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);

  return {
    start_date: getLocalDate(start),
    end_date: getLocalDate(now),
    clinic_id: "",
  };
}

const panelSx = {
  borderColor: "#dce5e9",
  borderRadius: "14px",
  boxShadow: "0 3px 12px rgba(27,42,54,0.035)",
  minWidth: 0,
};

const primaryButtonSx = {
  bgcolor: "#237a8a",
  color: "#fff",
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 700,
  px: 2.5,
  minHeight: 42,
  boxShadow: "0 8px 18px rgba(35,122,138,0.28)",
  "&:hover": {
    bgcolor: "#1b6372",
    boxShadow: "0 10px 22px rgba(35,122,138,0.34)",
  },
};

const outlineButtonSx = {
  color: "#237a8a",
  borderColor: "#b5cdd2",
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 700,
  minHeight: 42,
  px: 2,
  "&:hover": { bgcolor: "#e3f1f3", borderColor: "#237a8a" },
};

const fieldSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    bgcolor: "#f9fbfc",
    borderRadius: "10px",
    "& fieldset": { borderColor: "#c3ccd3" },
    "&:hover fieldset": { borderColor: "#3d929f" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(35,122,138,0.12)" },
    "&.Mui-focused fieldset": { borderColor: "#237a8a" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#237a8a" },
  "& .MuiInputBase-input": { minWidth: 0 },
};

const glyphs = {
  calendar:
    "M7 2v3M17 2v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  check: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7 12l3 3 7-7",
  cross: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9l6 6m0-6-6 6",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2",
  percent:
    "M6 18 18 6M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm10 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  person:
    "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2",
  login: "M13 4h6v16h-6M3 12h12m-4-4 4 4-4 4",
  chart: "M3 3v18h18M7 16v-4m5 4V7m5 9v-7",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
};

function ReportIcon({ name, sx }) {
  return (
    <SvgIcon sx={sx} aria-hidden="true">
      <path
        d={glyphs[name] || glyphs.chart}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

const statAppearance = {
  "primary.main": ["#237a8a", "#e3f1f3"],
  "success.main": ["#2e7d45", "#eaf5ed"],
  "warning.main": ["#a86411", "#fff3df"],
  "error.main": ["#b93e4b", "#fcecef"],
  "text.secondary": ["#647582", "#eef2f5"],
};

const statIcons = {
  "Total Appointments": "calendar",
  "Completed Appointments": "check",
  "Cancelled Appointments": "cross",
  "Cancellation Rate": "percent",
  "Pending Appointments": "clock",
  "Confirmed Appointments": "check",
  "No Shows": "person",
  "Account Registrations": "person",
  "Successful Login Events": "login",
};

function StatCard({ label, value, color = "primary.main" }) {
  const [ink, tint] = statAppearance[color] || statAppearance["primary.main"];
  return (
    <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 1.5, sm: 2.25 } }}>
      <Stack spacing={1.2}>
        <Box
          sx={{
            width: 39,
            height: 39,
            borderRadius: "11px",
            bgcolor: tint,
            color: ink,
            display: "grid",
            placeItems: "center",
          }}
        >
          <ReportIcon name={statIcons[label]} sx={{ fontSize: 23 }} />
        </Box>
        <Typography
          sx={{
            fontSize: { xs: "1.65rem", sm: "2rem" },
            fontWeight: 800,
            color: ink,
            lineHeight: 1.1,
            overflowWrap: "anywhere",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value ?? "—"}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: "#526672", fontWeight: 600, lineHeight: 1.35 }}
        >
          {label}
        </Typography>
      </Stack>
    </Paper>
  );
}

const chartTooltipStyle = {
  border: "1px solid #dce5e9",
  borderRadius: 10,
  padding: "10px 14px",
  boxShadow: "0 6px 20px rgba(27,42,54,0.10)",
  fontSize: 12,
};

function ChartCard({ title, description, children, tall = false }) {
  return (
    <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 1.5, sm: 2.5 } }}>
      <Stack spacing={2}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: "#1b2a36", lineHeight: 1.35 }}
          >
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: "#657784", mt: 0.5 }}>
            {description}
          </Typography>
        </Box>
        <Box
          sx={{
            width: "100%",
            height: tall ? 420 : { xs: 280, sm: 320 },
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            "& .recharts-wrapper": { fontSize: 12 },
            "& .recharts-legend-wrapper": { fontSize: 12 },
            "& > .MuiAlert-root": { width: "100%" },
          }}
        >
          {children}
        </Box>
      </Stack>
    </Paper>
  );
}

const reportMetrics = [
  { label: "Total", key: "total", color: "#154c5d" },
  { label: "Pending", key: "pending", color: "#a86411" },
  { label: "Confirmed", key: "confirmed", color: "#5276b5" },
  { label: "Completed", key: "completed", color: "#2e7d45" },
  { label: "Cancelled", key: "cancelled", color: "#b93e4b" },
  { label: "No Show", key: "no_show", color: "#657784" },
  { label: "Cancellation Rate", key: "cancellation_rate", color: "#b93e4b" },
];

function metricValue(record, metric) {
  return metric.key === "cancellation_rate"
    ? `${record.cancellation_rate}%`
    : record[metric.key];
}

function ReportTable({ title, records }) {
  return (
    <Paper
      variant="outlined"
      sx={{ ...panelSx, overflow: "hidden", containerType: "inline-size" }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        useFlexGap
        flexWrap="wrap"
        spacing={1}
        sx={{ p: { xs: 1.75, sm: 2.5 } }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, color: "#1b2a36" }}>
          {title}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            bgcolor: "#e3f1f3",
            color: "#154c5d",
            fontWeight: 700,
            borderRadius: "20px",
            px: 1.4,
            py: 0.6,
          }}
        >
          {records.length} {records.length === 1 ? "record" : "records"}
        </Typography>
      </Stack>

      {records.length === 0 ? (
        <Stack alignItems="center" spacing={1} sx={{ p: 4, color: "#657784" }}>
          <ReportIcon name="chart" sx={{ fontSize: 34, color: "#3d929f" }} />
          <Typography variant="body2">
            No appointment activity found.
          </Typography>
        </Stack>
      ) : (
        <>
          <TableContainer
            sx={{
              display: "none",
              "@container (min-width: 780px)": { display: "block" },
            }}
          >
            <Table
              sx={{
                tableLayout: "auto",
                "& th": {
                  bgcolor: "#f0f6f7",
                  color: "#3d5260",
                  fontWeight: 700,
                  fontSize: 12,
                  py: 1.5,
                },
                "& td": {
                  borderColor: "#edf1f3",
                  py: 1.8,
                  fontVariantNumeric: "tabular-nums",
                },
                "& td, & th": { px: 1.5, overflowWrap: "anywhere" },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  {reportMetrics.map((metric) => (
                    <TableCell key={metric.key} align="right">
                      {metric.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id} hover>
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {record.name}
                      </Typography>
                    </TableCell>
                    {reportMetrics.map((metric) => (
                      <TableCell
                        key={metric.key}
                        align="right"
                        sx={{ color: metric.color, fontWeight: 600 }}
                      >
                        {metricValue(record, metric)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: 1.5,
              p: 1.5,
              pt: 0,
              "@container (min-width: 780px)": { display: "none" },
            }}
          >
            {records.map((record) => (
              <Box
                key={record.id}
                sx={{
                  border: "1px solid #dce5e9",
                  borderRadius: "11px",
                  p: 1.5,
                }}
              >
                <Typography
                  fontWeight={700}
                  sx={{ mb: 1.5, overflowWrap: "anywhere", color: "#1b2a36" }}
                >
                  {record.name}
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                    gap: 1,
                  }}
                >
                  {reportMetrics.map((metric) => (
                    <Box
                      key={metric.key}
                      sx={{
                        bgcolor: "#f5f8f9",
                        borderRadius: "8px",
                        p: 1,
                        gridColumn:
                          metric.key === "cancellation_rate"
                            ? "1 / -1"
                            : "auto",
                      }}
                    >
                      <Typography variant="caption" color="text.secondary">
                        {metric.label}
                      </Typography>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: metric.color,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {metricValue(record, metric)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Paper>
  );
}

export default function Reports() {
  const { user } = useAuth();

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  const [filters, setFilters] = useState(getDefaultFilters);

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Generate report
  const loadReport = useCallback(
    async (selectedFilters) => {
      setLoading(true);
      setError("");

      try {
        const params = {
          start_date: selectedFilters.start_date,
          end_date: selectedFilters.end_date,
        };

        if (isSuperAdmin && selectedFilters.clinic_id) {
          params.clinic_id = selectedFilters.clinic_id;
        }

        const response = await api.get("/reports", { params });

        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to generate report.");
      } finally {
        setLoading(false);
      }
    },
    [isSuperAdmin],
  );

  // Generate the default 30-day report
  useEffect(() => {
    loadReport(getDefaultFilters());
  }, [loadReport]);

  function handleChange(e) {
    setFilters((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  function handleGenerate(e) {
    e.preventDefault();

    loadReport(filters);
  }

  function handleReset() {
    const defaults = getDefaultFilters();

    setFilters(defaults);

    loadReport(defaults);
  }

  // Display only successfully generated statistics
  const summary = loading || error ? {} : data?.summary || {};

  const filtersChanged =
    data &&
    (filters.start_date !== data.period.start_date ||
      filters.end_date !== data.period.end_date ||
      (isSuperAdmin && filters.clinic_id !== (data.scope.clinic_id || "")));

  const statusDistribution = [
    {
      name: "Pending",
      value: summary.pending || 0,
      color: chartColors.pending,
    },
    {
      name: "Confirmed",
      value: summary.confirmed || 0,
      color: chartColors.confirmed,
    },
    {
      name: "Completed",
      value: summary.completed || 0,
      color: chartColors.completed,
    },
    {
      name: "Cancelled",
      value: summary.cancelled || 0,
      color: chartColors.cancelled,
    },
    {
      name: "No Show",
      value: summary.no_show || 0,
      color: chartColors.no_show,
    },
  ].filter((item) => item.value > 0);

  return (
    <Stack
      spacing={{ xs: 2, sm: 3 }}
      sx={{
        minWidth: 0,
        containerType: "inline-size",
        "& .MuiAlert-root": { borderRadius: "10px" },
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{
          xs: "stretch",
          sm: "center",
        }}
        spacing={2}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            sx={{ color: "#237a8a", fontWeight: 800, letterSpacing: "0.09em" }}
          >
            EMedicare / {isSuperAdmin ? "Super Admin Portal" : "Clinic Reports"}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#1b2a36",
              fontSize: { xs: "1.65rem", sm: "2rem" },
              lineHeight: 1.2,
              mb: 0.75,
            }}
          >
            Reports and Analytics
          </Typography>

          <Typography color="text.secondary">
            {isSuperAdmin
              ? "Analyze activity across the healthcare network."
              : "Analyze appointment and healthcare service activity at your clinic."}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<ReportIcon name="download" />}
          sx={{
            ...primaryButtonSx,
            flexShrink: 0,
            alignSelf: { xs: "flex-start", sm: "center" },
          }}
          disabled={!data || loading || Boolean(error) || filtersChanged}
          onClick={() => exportReport(data)}
        >
          Export CSV
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 1.75, sm: 2.5 } }}>
        <Stack component="form" onSubmit={handleGenerate} spacing={2}>
          <Box>
            <Typography variant="h6" fontWeight={700} color="#1b2a36">
              Report Filters
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Select the reporting period{isSuperAdmin ? " and clinic" : ""}.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
              gap: 2,
            }}
          >
            <TextField
              sx={fieldSx}
              fullWidth
              label="Start Date"
              type="date"
              name="start_date"
              value={filters.start_date}
              onChange={handleChange}
              disabled={loading}
              required
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <TextField
              sx={fieldSx}
              fullWidth
              label="End Date"
              type="date"
              name="end_date"
              value={filters.end_date}
              onChange={handleChange}
              disabled={loading}
              required
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: {
                  min: filters.start_date,
                },
              }}
            />

            {isSuperAdmin && (
              <TextField
                select
                sx={fieldSx}
                fullWidth
                label="Clinic"
                name="clinic_id"
                value={filters.clinic_id}
                onChange={handleChange}
                disabled={loading}
                slotProps={{ inputLabel: { shrink: true } }}
                SelectProps={{ displayEmpty: true }}
              >
                <MenuItem value="">All Clinics</MenuItem>

                {(data?.clinics || []).map((clinic) => (
                  <MenuItem key={clinic.id} value={clinic.id}>
                    {clinic.name}
                    {clinic.status === "INACTIVE" ? " (Inactive)" : ""}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Box>

          <Typography variant="caption" color="text.secondary">
            Maximum reporting period: 366 days.
          </Typography>

          <Stack
            direction="row"
            spacing={1.25}
            useFlexGap
            flexWrap="wrap"
            justifyContent="flex-end"
            sx={{ pt: 1.5, borderTop: "1px solid #edf1f3" }}
          >
            <Button
              type="submit"
              variant="contained"
              sx={primaryButtonSx}
              disabled={loading}
            >
              Generate Report
            </Button>

            <Button
              variant="outlined"
              sx={outlineButtonSx}
              onClick={handleReset}
              disabled={loading}
            >
              Reset Filters
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {filtersChanged && !loading && !error && (
        <Alert severity="info">
          Your filters have changed. Click Generate Report.
        </Alert>
      )}

      {loading ? (
        <Box sx={{ p: 5, textAlign: "center" }}>
          <CircularProgress />
        </Box>
      ) : (
        data &&
        !error && (
          <>
            <Paper
              variant="outlined"
              sx={{ ...panelSx, bgcolor: "#f1f8f9", p: { xs: 1.5, sm: 2 } }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "#e3f1f3",
                    color: "#237a8a",
                    borderRadius: "10px",
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                  }}
                >
                  <ReportIcon name="calendar" />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="caption"
                    sx={{ color: "#526672", fontWeight: 700 }}
                  >
                    Generated report
                  </Typography>
                  <Typography
                    fontWeight={700}
                    sx={{ color: "#154c5d", overflowWrap: "anywhere" }}
                  >
                    {data.scope.clinic_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {data.period.start_date} to {data.period.end_date}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Box>
              <Typography variant="h6" fontWeight={700} color="#1b2a36">
                Appointment Overview
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Key indicators for the generated reporting period.
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                "@container (min-width: 680px)": {
                  gridTemplateColumns: "repeat(4,minmax(0,1fr))",
                },
                gap: { xs: 1.25, sm: 2 },
              }}
            >
              <StatCard label="Total Appointments" value={summary.total} />

              <StatCard
                label="Completed Appointments"
                value={summary.completed}
                color="success.main"
              />

              <StatCard
                label="Cancelled Appointments"
                value={summary.cancelled}
                color="error.main"
              />

              <StatCard
                label="Cancellation Rate"
                value={`${summary.cancellation_rate}%`}
                color="warning.main"
              />
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(min(100%, 135px),1fr))",
                gap: { xs: 1.25, sm: 2 },
              }}
            >
              <StatCard
                label="Pending Appointments"
                value={summary.pending}
                color="warning.main"
              />

              <StatCard
                label="Confirmed Appointments"
                value={summary.confirmed}
              />

              <StatCard
                label="No Shows"
                value={summary.no_show}
                color="text.secondary"
              />
            </Box>

            {summary.total === 0 && (
              <Alert severity="info">
                No appointments were scheduled within the selected reporting
                period.
              </Alert>
            )}

            <ChartCard
              title="Appointment Trends"
              description="Daily appointment activity within the selected period."
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.dailyActivity}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid stroke="#e3eaee" strokeDasharray="3 3" />

                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => value.slice(5)}
                    minTickGap={25}
                    tick={{ fontSize: 11, fill: "#657784" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    width={38}
                    tick={{ fontSize: 11, fill: "#657784" }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip contentStyle={chartTooltipStyle} />

                  <Legend
                    iconType="circle"
                    iconSize={9}
                    wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Total Appointments"
                    stroke={chartColors.primary}
                    strokeWidth={3}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke={chartColors.completed}
                    strokeWidth={2}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="cancelled"
                    name="Cancelled"
                    stroke={chartColors.cancelled}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(min(100%, 390px),1fr))",
                gap: { xs: 2, sm: 3 },
              }}
            >
              <ChartCard
                title="Appointment Status Distribution"
                description="Breakdown of appointments by current status."
              >
                {statusDistribution.length === 0 ? (
                  <Alert severity="info">No appointment data available.</Alert>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusDistribution}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="53%"
                        outerRadius="75%"
                        paddingAngle={2}
                      >
                        {statusDistribution.map((item) => (
                          <Cell key={item.name} fill={item.color} />
                        ))}
                      </Pie>

                      <Tooltip contentStyle={chartTooltipStyle} />

                      <Legend
                        iconType="circle"
                        iconSize={9}
                        wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              <ChartCard
                title="Healthcare Service Demand"
                description="Top five services ranked by appointment volume."
              >
                {data.serviceDemand.length === 0 ? (
                  <Alert severity="info">No service activity available.</Alert>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={data.serviceDemand.slice(0, 5)}
                      margin={{
                        top: 10,
                        right: 20,
                        left: 10,
                        bottom: 10,
                      }}
                    >
                      <CartesianGrid stroke="#e3eaee" strokeDasharray="3 3" />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#657784" }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        width={105}
                        tick={{ fontSize: 11, fill: "#657784" }}
                        tickFormatter={(value) =>
                          value.length > 20 ? `${value.slice(0, 20)}...` : value
                        }
                      />

                      <Tooltip contentStyle={chartTooltipStyle} />

                      <Bar
                        dataKey="total"
                        name="Appointments"
                        fill={chartColors.primary}
                        radius={[0, 6, 6, 0]}
                        maxBarSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </Box>

            <ChartCard
              title="Doctor Activity"
              tall
              description="Top ten doctors ranked by appointment volume."
            >
              {data.doctorActivity.length === 0 ? (
                <Alert severity="info">No doctor activity available.</Alert>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={data.doctorActivity.slice(0, 10)}
                    margin={{ top: 6, right: 12, left: 0, bottom: 6 }}
                  >
                    <CartesianGrid
                      stroke="#e3eaee"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "#657784" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={112}
                      tick={{ fontSize: 11, fill: "#657784" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) =>
                        value.length > 16 ? `${value.slice(0, 16)}…` : value
                      }
                    />

                    <Tooltip contentStyle={chartTooltipStyle} />

                    <Legend
                      iconType="circle"
                      iconSize={9}
                      wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                    />

                    <Bar
                      dataKey="total"
                      name="Total Appointments"
                      fill={chartColors.primary}
                      radius={[0, 5, 5, 0]}
                      maxBarSize={16}
                    />

                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill={chartColors.completed}
                      radius={[0, 5, 5, 0]}
                      maxBarSize={16}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {isSuperAdmin && !data.scope.clinic_id && (
              <ChartCard
                title="Clinic Activity Comparison"
                tall
                description="Top ten clinics by appointment volume."
              >
                {data.clinicActivity.length === 0 ? (
                  <Alert severity="info">No clinic activity available.</Alert>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={data.clinicActivity.slice(0, 10)}
                      margin={{ top: 6, right: 12, left: 0, bottom: 6 }}
                    >
                      <CartesianGrid
                        stroke="#e3eaee"
                        strokeDasharray="3 3"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#657784" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={112}
                        tick={{ fontSize: 11, fill: "#657784" }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) =>
                          value.length > 16 ? `${value.slice(0, 16)}…` : value
                        }
                      />

                      <Tooltip contentStyle={chartTooltipStyle} />

                      <Legend
                        iconType="circle"
                        iconSize={9}
                        wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                      />

                      <Bar
                        dataKey="total"
                        name="Total Appointments"
                        fill={chartColors.primary}
                        radius={[0, 5, 5, 0]}
                        maxBarSize={16}
                      />

                      <Bar
                        dataKey="completed"
                        name="Completed"
                        fill={chartColors.completed}
                        radius={[0, 5, 5, 0]}
                        maxBarSize={16}
                      />

                      <Bar
                        dataKey="cancelled"
                        name="Cancelled"
                        fill={chartColors.cancelled}
                        radius={[0, 5, 5, 0]}
                        maxBarSize={16}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            )}

            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={700} color="#1b2a36">
                User Activity
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  gap: 2,
                }}
              >
                <StatCard
                  label="Account Registrations"
                  value={summary.registrations}
                />

                <StatCard
                  label="Successful Login Events"
                  value={summary.successful_logins}
                  color="success.main"
                />
              </Box>

            </Stack>

            <ReportTable
              title="Service Demand Report"
              records={data.serviceDemand}
            />

            <ReportTable
              title="Doctor Activity Report"
              records={data.doctorActivity}
            />

            {isSuperAdmin && (
              <ReportTable
                title="Clinic Activity Report"
                records={data.clinicActivity}
              />
            )}
          </>
        )
      )}
    </Stack>
  );
}
