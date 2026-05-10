import "./App.css";

import React, { useState } from "react";
import { Alert, Grid, Paper, Snackbar } from "@mui/material";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";
import AddPhotoDialog from "./components/AddPhotoDialog";
import fetchModel from "./lib/fetchModelData";

function AppContent() {
  const [advancedFeaturesEnabled, setAdvancedFeaturesEnabled] = useState(false);
  const [loginUser, setLoginUser] = useState(null);
  const [addPhotoOpen, setAddPhotoOpen] = useState(false);
  const [photoVersion, setPhotoVersion] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: "" });
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await fetchModel("/admin/logout", { method: "POST" });
    } catch {
      // ignore — vẫn clear state phía client
    }
    setLoginUser(null);
  };

  const handlePhotoUploaded = () => {
    setPhotoVersion((v) => v + 1);
    setSnackbar({ open: true, message: "Đã thêm ảnh thành công!" });
    if (loginUser) {
      navigate(`/photos/${loginUser._id}`);
    }
  };

  const isLoggedIn = Boolean(loginUser);

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            advancedFeaturesEnabled={advancedFeaturesEnabled}
            setAdvancedFeaturesEnabled={setAdvancedFeaturesEnabled}
            loginUser={loginUser}
            onLogout={handleLogout}
            onAddPhoto={() => setAddPhotoOpen(true)}
          />
        </Grid>
        <div className="main-topbar-buffer" />
        {isLoggedIn ? (
          <>
            <Grid item sm={3}>
              <Paper className="main-grid-item">
                <UserList />
              </Paper>
            </Grid>
            <Grid item sm={9}>
              <Paper className="main-grid-item">
                <Routes>
                  <Route path="/users/:userId" element={<UserDetail />} />
                  <Route
                    path="/photos/:userId"
                    element={(
                      <UserPhotos
                        advancedFeaturesEnabled={advancedFeaturesEnabled}
                        photoVersion={photoVersion}
                      />
                    )}
                  />
                  <Route
                    path="/photos/:userId/:photoId"
                    element={(
                      <UserPhotos
                        advancedFeaturesEnabled={advancedFeaturesEnabled}
                        photoVersion={photoVersion}
                      />
                    )}
                  />
                  <Route path="/users" element={<UserList />} />
                  <Route path="/" element={<Navigate replace to="/users" />} />
                  <Route path="*" element={<Navigate replace to="/users" />} />
                </Routes>
              </Paper>
            </Grid>
          </>
        ) : (
          <Grid item xs={12}>
            <Paper className="main-grid-item">
              <Routes>
                <Route
                  path="/login"
                  element={<LoginRegister onLogin={setLoginUser} />}
                />
                <Route
                  path="*"
                  element={<LoginRegister onLogin={setLoginUser} />}
                />
              </Routes>
            </Paper>
          </Grid>
        )}
      </Grid>

      <AddPhotoDialog
        open={addPhotoOpen}
        onClose={() => setAddPhotoOpen(false)}
        onUploaded={handlePhotoUploaded}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;
