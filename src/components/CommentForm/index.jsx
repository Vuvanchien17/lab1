import React, { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";

import fetchModel from "../../lib/fetchModelData";

/**
 * CommentForm - Form thêm comment vào một photo cụ thể.
 *
 * @param {string} photoId            ID của photo đang được comment.
 * @param {function} onCommentAdded   Callback gọi sau khi đăng thành công (để refresh list).
 */
function CommentForm({ photoId, onCommentAdded }) {
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      setError("Comment không được để trống.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await fetchModel(`/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: { comment: trimmed },
      });
      setComment("");
      if (onCommentAdded) {
        await onCommentAdded();
      }
    } catch (err) {
      setError("Không thể đăng comment. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <TextField
        fullWidth
        multiline
        minRows={2}
        size="small"
        placeholder="Viết comment cho ảnh này..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        disabled={submitting}
      />
      {error && (
        <Typography color="error" variant="caption" sx={{ display: "block", mt: 0.5 }}>
          {error}
        </Typography>
      )}
      <Box sx={{ mt: 1, display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="submit"
          variant="contained"
          size="small"
          disabled={submitting || !comment.trim()}
        >
          {submitting ? "Đang đăng..." : "Đăng comment"}
        </Button>
      </Box>
    </Box>
  );
}

export default CommentForm;
