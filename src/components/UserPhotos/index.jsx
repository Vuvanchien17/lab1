import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Grid,
  Typography,
  CircularProgress,
  ButtonGroup,
} from "@mui/material";
import { Link, useParams, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel, { imageUrl } from "../../lib/fetchModelData";
import CommentForm from "../CommentForm";

function formatDateTime(dateTimeString) {
  if (!dateTimeString) {
    return "";
  }

  const isoString = dateTimeString.replace(" ", "T");
  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return dateTimeString;
  }

  return date.toLocaleString();
}

function getLocalImageUrl(fileName) {
  try {
    return require(`../../images/${fileName}`);
  } catch {
    return null;
  }
}

function PhotoMedia({ fileName, alt }) {
  const [src, setSrc] = useState(() => imageUrl(fileName));
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    setSrc(imageUrl(fileName));
    setTriedFallback(false);
  }, [fileName]);

  const handleError = () => {
    if (triedFallback) return;
    setTriedFallback(true);
    const local = getLocalImageUrl(fileName);
    if (local) setSrc(local);
  };

  if (!fileName) return null;
  return (
    <CardMedia
      component="img"
      image={src}
      alt={alt || fileName}
      onError={handleError}
    />
  );
}

function PhotoComments({ comments }) {
  if (!comments || comments.length === 0) {
    return <Typography>No comments for this photo.</Typography>;
  }
  return comments.map((comment) => (
    <Box key={comment._id} sx={{ mb: 2 }}>
      <Typography variant="body2" color="textSecondary">
        {formatDateTime(comment.date_time)}
      </Typography>
      {comment.user && (
        <Typography variant="body2">
          <strong>
            <Button
              component={Link}
              to={`/users/${comment.user._id}`}
              size="small"
            >
              {comment.user.first_name} {comment.user.last_name}
            </Button>
          </strong>
        </Typography>
      )}
      <Typography variant="body1">{comment.comment}</Typography>
    </Box>
  ));
}

/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos({ advancedFeaturesEnabled, photoVersion = 0 }) {
  const { userId, photoId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshPhotos = useCallback(async () => {
    const photosData = await fetchModel(`/photosOfUser/${userId}`);
    setPhotos(photosData);
  }, [userId]);

  useEffect(() => {
    const loadUserAndPhotos = async () => {
      try {
        const [userData, photosData] = await Promise.all([
          fetchModel(`/user/${userId}`),
          fetchModel(`/photosOfUser/${userId}`),
        ]);
        setUser(userData);
        setPhotos(photosData);

        if (advancedFeaturesEnabled && photoId && photosData.length > 0) {
          const index = photosData.findIndex((p) => p._id === photoId);
          if (index !== -1) {
            setCurrentPhotoIndex(index);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadUserAndPhotos();
  }, [userId, photoId, advancedFeaturesEnabled, photoVersion]);

  const handlePreviousPhoto = () => {
    if (currentPhotoIndex > 0) {
      const newIndex = currentPhotoIndex - 1;
      setCurrentPhotoIndex(newIndex);
      navigate(`/photos/${userId}/${photos[newIndex]._id}`);
    }
  };

  const handleNextPhoto = () => {
    if (currentPhotoIndex < photos.length - 1) {
      const newIndex = currentPhotoIndex + 1;
      setCurrentPhotoIndex(newIndex);
      navigate(`/photos/${userId}/${photos[newIndex]._id}`);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Typography color="error">Error loading photos: {error}</Typography>;
  }

  if (!user) {
    return <Typography variant="h6">User not found</Typography>;
  }

  // Render single photo view with stepper (Advanced Features enabled)
  if (advancedFeaturesEnabled && photos.length > 0) {
    const currentPhoto = photos[currentPhotoIndex];

    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Photos of {user.first_name} {user.last_name}
        </Typography>

        <Typography variant="body2" color="textSecondary" gutterBottom>
          Photo {currentPhotoIndex + 1} of {photos.length}
        </Typography>

        <Card sx={{ mb: 2 }}>
          <PhotoMedia fileName={currentPhoto.file_name} />
          <CardContent>
            <Typography variant="subtitle1" gutterBottom>
              {formatDateTime(currentPhoto.date_time)}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle2" gutterBottom>
              Comments
            </Typography>
            <PhotoComments comments={currentPhoto.comments} />
            <Divider sx={{ my: 2 }} />
            <CommentForm
              photoId={currentPhoto._id}
              onCommentAdded={refreshPhotos}
            />
          </CardContent>
        </Card>

        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
          <ButtonGroup>
            <Button
              onClick={handlePreviousPhoto}
              disabled={currentPhotoIndex === 0}
              variant="contained"
            >
              ← Previous
            </Button>
            <Button
              onClick={handleNextPhoto}
              disabled={currentPhotoIndex === photos.length - 1}
              variant="contained"
            >
              Next →
            </Button>
          </ButtonGroup>
        </Box>

        <Box sx={{ mt: 2 }}>
          <Button component={Link} to={`/users/${user._id}`} variant="outlined">
            Back to {user.first_name} {user.last_name}
          </Button>
        </Box>
      </Box>
    );
  }

  // Render normal view with all photos
  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Photos of {user.first_name} {user.last_name}
      </Typography>

      {photos.length === 0 ? (
        <Typography>No photos found for this user.</Typography>
      ) : (
        <Grid container spacing={2}>
          {photos.map((photo) => {
            return (
              <Grid item xs={12} key={photo._id}>
                <Card>
                  <PhotoMedia fileName={photo.file_name} alt={photo.file_name} />
                  <CardContent>
                    <Typography variant="subtitle1" gutterBottom>
                      {formatDateTime(photo.date_time)}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      Comments
                    </Typography>
                    <PhotoComments comments={photo.comments} />
                    <Divider sx={{ my: 2 }} />
                    <CommentForm
                      photoId={photo._id}
                      onCommentAdded={refreshPhotos}
                    />
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <Box sx={{ mt: 2 }}>
        <Button component={Link} to={`/users/${user._id}`} variant="outlined">
          Back to {user.first_name} {user.last_name}
        </Button>
      </Box>
    </Box>
  );
}

export default UserPhotos;
