import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  IconButton,
  TextField,
  Tooltip,
} from "@mui/material";

import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search,
} from "@mui/icons-material";

export default function DataTable({
  columns = [],
  rows = [],
  onEdit,
  onDelete,
  onView,
  title = "Data Table",
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState("");

  const filteredRows = useMemo(() => {
    if (!search) return rows;

    return rows.filter((row) =>
      JSON.stringify(row).toLowerCase().includes(search.toLowerCase())
    );
  }, [search, rows]);

  return (
    <Paper
      elevation={2}
      className="p-4 rounded-xl bg-white dark:bg-gray-900 dark:text-white"
    >

      {/* Header with Search */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{title}</h2>

        <div className="flex items-center gap-2">
          <Search className="text-gray-500 dark:text-gray-300" />
          <TextField
            variant="standard"
            placeholder="Search..."
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              input: { color: "inherit" },
            }}
          />
        </div>
      </div>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow className="bg-gray-100 dark:bg-gray-800">
              {columns.map((col) => (
                <TableCell
                  key={col.field}
                  className="font-semibold dark:text-gray-100"
                  style={{ width: col.width || "auto" }}
                >
                  {col.headerName}
                </TableCell>
              ))}

              {/* Actions Column */}
              {(onEdit || onDelete || onView) && (
                <TableCell className="font-semibold">Actions</TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredRows
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, idx) => (
                <TableRow
                  key={idx}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  {columns.map((col) => (
                    <TableCell key={col.field}>
                      {col.render ? col.render(row) : row[col.field]}
                    </TableCell>
                  ))}

                  {/* ACTION BUTTONS */}
                  {(onEdit || onDelete || onView) && (
                    <TableCell className="flex gap-2">
                      {onView && (
                        <Tooltip title="View">
                          <IconButton onClick={() => onView(row)}>
                            <ViewIcon className="text-blue-600" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {onEdit && (
                        <Tooltip title="Edit">
                          <IconButton onClick={() => onEdit(row)}>
                            <EditIcon className="text-green-600" />
                          </IconButton>
                        </Tooltip>
                      )}

                      {onDelete && (
                        <Tooltip title="Delete">
                          <IconButton onClick={() => onDelete(row)}>
                            <DeleteIcon className="text-red-600" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* PAGINATION */}
      <TablePagination
        component="div"
        count={filteredRows.length}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />
    </Paper>
  );
}
