import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  TextField,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";

const API = "http://localhost:5000/auditlogs"; // Adjust backend route

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);
  const rowsPerPage = 10;

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get(API);
      setLogs(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Search filter
  useEffect(() => {
    const lower = search.toLowerCase();
    setFiltered(
      logs.filter(
        (log) =>
          log.action?.toLowerCase().includes(lower) ||
          log.user?.toLowerCase().includes(lower) ||
          log.module?.toLowerCase().includes(lower)
      )
    );
    setPage(1);
  }, [search]);

  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Audit Logs</h1>

      {/* Search Bar */}
      <div className="max-w-md">
        <TextField
          label="Search logs..."
          variant="outlined"
          fullWidth
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Logs Table */}
      <Card className="shadow-md">
        <Table>
          <TableHead>
            <TableRow className="bg-gray-100 dark:bg-gray-800">
              <TableCell>User</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Module</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>View</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paginated.map((log, index) => (
              <TableRow
                key={index}
                className="hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <TableCell>{log.user}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell>{log.module}</TableCell>
                <TableCell>
                  {new Date(log.timestamp).toLocaleString()}
                </TableCell>
                <TableCell>
                  <IconButton
                    onClick={() => setSelectedLog(log)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}

            {paginated.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">
                  No records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <div className="flex justify-center py-4">
          <Pagination
            count={Math.ceil(filtered.length / rowsPerPage)}
            page={page}
            onChange={(e, v) => setPage(v)}
            color="primary"
          />
        </div>
      </Card>

      {/* JSON Viewer Modal */}
      <Dialog
        open={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Log Details</DialogTitle>
        <DialogContent>
          <pre className="bg-gray-900 text-green-300 p-4 rounded-lg overflow-auto text-sm">
            {JSON.stringify(selectedLog, null, 2)}
          </pre>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedLog(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
