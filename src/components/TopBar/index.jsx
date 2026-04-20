import React, { useState, useEffect } from "react";
import {
  AppBar,
  Box,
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
function TopBar({ advancedFeaturesEnabled, setAdvancedFeaturesEnabled }) {
  const userDetailMatch = useMatch("/users/:userId");
  const userPhotosMatch = useMatch("/photos/:userId");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    if (userDetailMatch?.params?.userId) {
      fetchModel(`/user/${userDetailMatch.params.userId}`)
        .then((user) => {
          setUserName(`${user.first_name} ${user.last_name}`);
        })
        .catch(() => {
          setUserName("");
        });
    } else if (userPhotosMatch?.params?.userId) {
      fetchModel(`/user/${userPhotosMatch.params.userId}`)
        .then((user) => {
          setUserName(`Photos of ${user.first_name} ${user.last_name}`);
        })
        .catch(() => {
          setUserName("");
        });
    } else {
      setUserName("");
    }
  }, [userDetailMatch, userPhotosMatch]);

  let title = "Photo Sharing App";
  if (userName) {
    title = userName;
  }

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" color="inherit">
          Your Name
        </Typography>
        <Box>
          <Typography variant="subtitle1" color="inherit">
            {title}
          </Typography>
        </Box>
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
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
