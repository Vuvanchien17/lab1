import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";

import fetchModel from "../../lib/fetchModelData";

/**
 * AddPhotoDialog - Dialog cho user upload ảnh mới.
 * Body gửi đi: multipart/form-data với field "photo".
 *
 * @param {boolean} open
 * @param {function} onClose       Đóng dialog (parent set state).
 * @param {function} onUploaded    Callback sau khi upload thành công.
 */
function AddPhotoDialog({ open, onClose, onUploaded }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const reset = () => {
    setFile(null);
    setError(null);
    setSubmitting(false);
  };

  const handleClose = () => {
    if (submitting) return;
    reset();
    onClose();
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Vui lòng chọn ảnh trước khi upload.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("photo", file);
      await fetchModel("/photos/new", { method: "POST", body: formData });
      reset();
      onClose();
      if (onUploaded) onUploaded();
    } catch (err) {
      setError("Upload thất bại. Vui lòng thử lại.");
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Add Photo</DialogTitle>
      <DialogContent dividers>
        <Button variant="outlined" component="label" disabled={submitting}>
          Chọn ảnh
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />
        </Button>
        {file && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            {file.name} ({Math.round(file.size / 1024)} KB)
          </Typography>
        )}
        {previewUrl && (
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <img
              src={previewUrl}
              alt="preview"
              style={{ maxWidth: "100%", maxHeight: 360, borderRadius: 4 }}
            />
          </Box>
        )}
        {error && (
          <Typography color="error" sx={{ mt: 2 }}>
            {error}
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={submitting || !file}
        >
          {submitting ? "Đang upload..." : "Upload"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AddPhotoDialog;
