import React, { useState, useEffect } from "react";
import {
  AppBar,
  Box,
  Button,
  Toolbar,
  Typography,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { useMatch } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar({
  advancedFeaturesEnabled,
  setAdvancedFeaturesEnabled,
  loginUser,
  onLogout,
  onAddPhoto,
}) {
  const userDetailMatch = useMatch("/users/:userId");
  const userPhotosMatch = useMatch("/photos/:userId");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const loadUserName = async () => {
      if (!loginUser) {
        setUserName("");
        return;
      }
      if (userDetailMatch?.params?.userId) {
        try {
          const user = await fetchModel(`/user/${userDetailMatch.params.userId}`);
          setUserName(`${user.first_name} ${user.last_name}`);
        } catch {
          setUserName("");
        }
      } else if (userPhotosMatch?.params?.userId) {
        try {
          const user = await fetchModel(`/user/${userPhotosMatch.params.userId}`);
          setUserName(`Photos of ${user.first_name} ${user.last_name}`);
        } catch {
          setUserName("");
        }
      } else {
        setUserName("");
      }
    };
    loadUserName();
  }, [userDetailMatch, userPhotosMatch, loginUser]);

  let title = "Photo Sharing App";
  if (userName) {
    title = userName;
  }

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {loginUser ? (
            <>
              <Typography variant="h6" color="inherit">
                Hi {loginUser.first_name}
              </Typography>
              <Button color="inherit" variant="outlined" onClick={onAddPhoto}>
                Add Photo
              </Button>
              <Button color="inherit" variant="outlined" onClick={onLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Typography variant="h6" color="inherit">
              Please Login
            </Typography>
          )}
        </Box>
        <Box>
          <Typography variant="subtitle1" color="inherit">
            {title}
          </Typography>
        </Box>
        {loginUser ? (
          <FormControlLabel
            control={
              <Checkbox
                checked={advancedFeaturesEnabled}
                onChange={(e) => setAdvancedFeaturesEnabled(e.target.checked)}
                sx={{
                  color: "white",
                  "&.Mui-checked": {
                    color: "white",
                  },
                }}
              />
            }
            label={
              <span style={{ color: "white", fontSize: "0.875rem" }}>
                Advanced Features
              </span>
            }
            sx={{ mr: 0 }}
          />
        ) : (
          <Box />
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
