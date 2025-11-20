import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import { useState, useEffect } from "react";

export default function ModalForm({
  open,
  onClose,
  onSubmit,
  title = "Form",
  fields = [],
  initialValues = {},
}) {
  const [formData, setFormData] = useState({});

  // Load initial values when editing
  useEffect(() => {
    setFormData(initialValues);
  }, [initialValues]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onSubmit(formData);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      className="dark:bg-gray-900 dark:text-white"
    >
      <DialogTitle className="dark:text-white font-semibold">
        {title}
      </DialogTitle>

      <DialogContent dividers className="space-y-4 dark:bg-gray-900">
        {fields.map((field) => (
          <TextField
            key={field.name}
            fullWidth
            label={field.label}
            type={field.type || "text"}
            value={formData[field.name] || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            required={field.required}
            multiline={field.multiline}
            minRows={field.multiline ? 3 : 1}
            InputLabelProps={{
              className: "dark:text-gray-300",
            }}
            inputProps={{
              className: "dark:text-white",
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "gray" },
                "&:hover fieldset": { borderColor: "white" },
              },
            }}
          />
        ))}
      </DialogContent>

      <DialogActions className="dark:bg-gray-900">
        <Button onClick={onClose} color="error">
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" color="primary">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
