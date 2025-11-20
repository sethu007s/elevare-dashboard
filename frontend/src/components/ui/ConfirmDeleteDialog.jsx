import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const ConfirmDeleteDialog = ({ open, onClose, onConfirm, title = "Delete Item", message }) => {
  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="xs"
      fullWidth
      PaperProps={{
        className: "dark:bg-gray-800 bg-white dark:text-gray-100",
      }}
    >
      <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
        <WarningAmberIcon /> {title}
      </DialogTitle>

      <DialogContent>
        <Typography className="text-gray-700 dark:text-gray-300">
          {message || "Are you sure you want to delete this item? This action cannot be undone."}
        </Typography>
      </DialogContent>

      <DialogActions className="px-4 pb-4">
        <Button
          onClick={onClose}
          variant="outlined"
          className="!border-gray-400 !text-gray-700 dark:!text-gray-200 dark:!border-gray-500"
        >
          Cancel
        </Button>

        <Button
          onClick={onConfirm}
          variant="contained"
          color="error"
          className="!bg-red-600 hover:!bg-red-700 text-white"
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDeleteDialog;
