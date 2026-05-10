import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import fetchModel from "../../lib/fetchModelData";

const EMPTY_REGISTER = {
  login_name: "",
  password: "",
  confirm_password: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginForm({ onLogin }) {
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginName.trim() || !password) {
      setError("Vui lòng nhập đầy đủ login name và password.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const user = await fetchModel("/admin/login", {
        method: "POST",
        body: { login_name: loginName.trim(), password },
      });
      onLogin(user);
      navigate(`/users/${user._id}`);
    } catch (err) {
      setError(err.message || "Đăng nhập thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 2 }}>
      <TextField
        fullWidth
        label="Login Name"
        value={loginName}
        onChange={(e) => setLoginName(e.target.value)}
        margin="normal"
        autoFocus
      />
      <TextField
        fullWidth
        type="password"
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        margin="normal"
      />
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      <Button
        type="submit"
        variant="contained"
        fullWidth
        disabled={submitting}
        sx={{ mt: 2 }}
      >
        {submitting ? "Đang đăng nhập..." : "Login"}
      </Button>
    </Box>
  );
}

function RegisterForm() {
  const [form, setForm] = useState(EMPTY_REGISTER);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    if (!form.login_name.trim()) return "Login name là bắt buộc.";
    if (!form.password) return "Password là bắt buộc.";
    if (!form.confirm_password) return "Vui lòng xác nhận password.";
    if (form.password !== form.confirm_password)
      return "Password xác nhận không khớp.";
    if (!form.first_name.trim()) return "First name là bắt buộc.";
    if (!form.last_name.trim()) return "Last name là bắt buộc.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setSuccess(null);
      return;
    }
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const created = await fetchModel("/user", {
        method: "POST",
        body: {
          login_name: form.login_name.trim(),
          password: form.password,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          location: form.location.trim(),
          description: form.description.trim(),
          occupation: form.occupation.trim(),
        },
      });
      setSuccess(
        `Đăng ký thành công cho "${created.login_name}". Bạn có thể đăng nhập ngay.`,
      );
      setForm(EMPTY_REGISTER);
    } catch (err) {
      setError(err.message || "Đăng ký thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 2 }}>
      <TextField
        fullWidth
        required
        label="Login Name"
        value={form.login_name}
        onChange={update("login_name")}
        margin="normal"
      />
      <TextField
        fullWidth
        required
        type="password"
        label="Password"
        value={form.password}
        onChange={update("password")}
        margin="normal"
      />
      <TextField
        fullWidth
        required
        type="password"
        label="Confirm Password"
        value={form.confirm_password}
        onChange={update("confirm_password")}
        margin="normal"
      />
      <TextField
        fullWidth
        required
        label="First Name"
        value={form.first_name}
        onChange={update("first_name")}
        margin="normal"
      />
      <TextField
        fullWidth
        required
        label="Last Name"
        value={form.last_name}
        onChange={update("last_name")}
        margin="normal"
      />
      <TextField
        fullWidth
        label="Location"
        value={form.location}
        onChange={update("location")}
        margin="normal"
      />
      <TextField
        fullWidth
        multiline
        minRows={2}
        label="Description"
        value={form.description}
        onChange={update("description")}
        margin="normal"
      />
      <TextField
        fullWidth
        label="Occupation"
        value={form.occupation}
        onChange={update("occupation")}
        margin="normal"
      />
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {success}
        </Alert>
      )}
      <Button
        type="submit"
        variant="contained"
        fullWidth
        disabled={submitting}
        sx={{ mt: 2 }}
      >
        {submitting ? "Đang đăng ký..." : "Register Me"}
      </Button>
    </Box>
  );
}

/**
 * LoginRegister - Tabs cho Login và Register.
 * @param {function} onLogin   Callback khi login thành công.
 */
function LoginRegister({ onLogin }) {
  const [tab, setTab] = useState(0);

  return (
    <Paper sx={{ p: 3, maxWidth: 480, mx: "auto", mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        {tab === 0 ? "Login" : "Register"}
      </Typography>
      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        variant="fullWidth"
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Login" />
        <Tab label="Register" />
      </Tabs>
      {tab === 0 ? (
        <LoginForm onLogin={onLogin} />
      ) : (
        <RegisterForm />
      )}
    </Paper>
  );
}

export default LoginRegister;
