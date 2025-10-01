"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  TextField,
  Button,
  Typography,
  CircularProgress,
  Box,
  Container,
  Paper,
  Alert,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { styled } from "@mui/system";

import api from "@/api"; // your axios instance

// Import global styles or specific component styles if needed
// import "@/styles/components/button.css";
// import "@/styles/components/input.css";
// import "@/styles/components/card.css"; // We'll use MUI Paper for card look

// You might still want to use your items.module.css for specific overrides
import styles from "@/styles/pages/items.module.css";





// --- Theme for a modern dark look ---
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#BB86FC", // A vibrant purple for primary actions
    },
    secondary: {
      main: "#03DAC6", // A teal for secondary actions
    },
    background: {
      default: "#121212", // Dark background
      paper: "#1E1E1E", // Slightly lighter for cards/surfaces
    },
    text: {
      primary: "#E0E0E0", // Light gray text
      secondary: "#A0A0A0", // Medium gray for secondary text
    },
  },
  typography: {
    fontFamily: ['"Inter"', "sans-serif"].join(","),
    h5: {
      fontWeight: 600,
      color: "#E0E0E0",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: "8px",
          padding: "10px 20px",
          "&.MuiButton-containedPrimary": {
            backgroundColor: "#BB86FC",
            color: "#121212",
            "&:hover": {
              backgroundColor: "#A775F0",
            },
          },
          "&.MuiButton-outlined": {
            borderColor: "#404040",
            color: "#BB86FC",
            "&:hover": {
              borderColor: "#BB86FC",
              backgroundColor: "rgba(187, 134, 252, 0.08)",
            },
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
            "& fieldset": {
              borderColor: "#404040",
            },
            "&:hover fieldset": {
              borderColor: "#BB86FC",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#BB86FC",
              borderWidth: "1px",
            },
          },
          "& .MuiInputLabel-root": {
            color: "#A0A0A0",
          },
          "& .MuiInputLabel-root.Mui-focused": {
            color: "#BB86FC",
          },
          "& .MuiInputBase-input": {
            color: "#E0E0E0",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: "12px", // Slightly more rounded for a modern feel
          border: "1px solid #282828", // Subtle border
          boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.3)", // Deeper shadow
          backgroundColor: "#1E1E1E", // Matches background.paper
        },
      },
    },
  },
});

// --- Styled Components for Layout (optional, can use Box directly) ---
const StyledContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
  minHeight: "100vh",
  backgroundColor: theme.palette.background.default,
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-start", // Align to top
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: "700px",
  width: "100%",
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2), // Consistent spacing between elements
}));

export default function ItemDetailsPage() {
  const { id } = useParams(); // get item id from URL
  const router = useRouter();
  // const [item, setItem] = useState<any>(null);
  const [item, setItem] = useState({
    auction_start: "",
    auction_end: "",
    title: "",
    description: "",
    start_price: 0,
    // add other expected fields here
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isValidDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return !isNaN(date.getTime());
  };
  
  const payload = {
    ...item,
    auction_start: isValidDate(item.auction_start) ? new Date(item.auction_start).toISOString() : null,
    auction_end: isValidDate(item.auction_end) ? new Date(item.auction_end).toISOString() : null,
  };


  // Fetch item details
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const token = localStorage.getItem("authToken") || "";
        if (!token) {
          setError("Authentication token not found. Please log in.");
          setLoading(false);
          return;
        }
        const res = await api.get(`/auctions/review/${id}/`, {
          headers: { Authorization: `Token ${token}` },
        });
        // Format dates for display in datetime-local inputs
        const fetchedItem = {
          ...res.data,
          auction_start: res.data.auction_start
            ? new Date(res.data.auction_start).toISOString().slice(0, 16)
            : "",
          auction_end: res.data.auction_end
            ? new Date(res.data.auction_end).toISOString().slice(0, 16)
            : "",
        };
        setItem(fetchedItem);
      } catch (err: any) {
        console.error("Failed to fetch item:", err);
        setError(
          err.response?.data?.detail || "Failed to load item details."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleSave = async () => {
    setError(null); // Clear previous errors
    setSuccess(null); // Clear previous success messages
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Authentication token not found. Please log in again.");
        return;
      }

      // Prepare payload with dates converted to ISO string for backend
      const payload = {
        ...item,
        auction_start: item.auction_start
          ? new Date(item.auction_start).toISOString()
          : null,
        auction_end: item.auction_end
          ? new Date(item.auction_end).toISOString()
          : null,
      };

      const response = await api.patch(`/auctions/review/${id}/`, payload, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 200 || response.status === 204) {
        setSuccess("Item updated successfully!");
        // Optionally, redirect after a short delay to show success message
        setTimeout(() => {
          router.push("/auctioneerdashboard");
        }, 1500);
      } else {
        console.warn("Unexpected response:", response);
        setError("Update completed, but response was unexpected.");
      }
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        "An unknown error occurred.";
      console.error("Failed to update item:", message);
      setError(`Failed to update item: ${message}`);
    }
  };

  if (loading) {
    return (
      <ThemeProvider theme={darkTheme}>
        <StyledContainer>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="80vh"
          >
            <CircularProgress color="primary" />
            <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>
              Loading item details...
            </Typography>
          </Box>
        </StyledContainer>
      </ThemeProvider>
    );
  }

  if (error && !item) {
    // Show error if item couldn't be loaded at all
    return (
      <ThemeProvider theme={darkTheme}>
        <StyledContainer>
          <StyledPaper elevation={3}>
            <Alert severity="error">{error}</Alert>
            <Button variant="outlined" onClick={() => router.back()}>
              Go Back
            </Button>
          </StyledPaper>
        </StyledContainer>
      </ThemeProvider>
    );
  }

  if (!item) {
    return (
      <ThemeProvider theme={darkTheme}>
        <StyledContainer>
          <StyledPaper elevation={3}>
            <Typography variant="h6" color="text.primary">
              Item not found
            </Typography>
            <Button variant="outlined" onClick={() => router.back()}>
              Go Back
            </Button>
          </StyledPaper>
        </StyledContainer>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={darkTheme}>
      <StyledContainer>
        <StyledPaper elevation={3} className={styles.card}>
          <Typography variant="h5" component="h1" gutterBottom>
            Edit Auction Item
          </Typography>

          {success && <Alert severity="success">{success}</Alert>}
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            fullWidth
            label="Title"
            value={item.title || ""}
            onChange={(e) => setItem({ ...item, title: e.target.value })}
            margin="normal"
            variant="outlined"
          />
          <TextField
            fullWidth
            label="Description"
            value={item.description || ""}
            onChange={(e) => setItem({ ...item, description: e.target.value })}
            margin="normal"
            multiline
            rows={4} // Increased rows for better description visibility
            variant="outlined"
          />
          <TextField
            fullWidth
            label="Starting Bid"
            type="number"
            value={item.start_price || ""}
            onChange={(e) =>
              setItem({ ...item, start_price: parseFloat(e.target.value) })
            }
            margin="normal"
            variant="outlined"
            InputProps={{ inputProps: { min: 0 } }} // Ensure non-negative bids
          />

          <TextField
            fullWidth
            type="datetime-local"
            label="Auction Start Time"
            value={item.auction_start || ""}
            onChange={(e) => setItem({ ...item, auction_start: e.target.value })}
            margin="normal"
            InputLabelProps={{ shrink: true }}
            variant="outlined"
          />
          <TextField
            fullWidth
            type="datetime-local"
            label="Auction End Time"
            value={item.auction_end || ""}
            onChange={(e) => setItem({ ...item, auction_end: e.target.value })}
            margin="normal"
            InputLabelProps={{ shrink: true }}
            variant="outlined"
          />

          <Box
            sx={{
              display: "flex",
              gap: "16px",
              marginTop: "20px",
              justifyContent: "flex-end", // Align buttons to the right
            }}
          >
            <Button variant="outlined" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </Box>
        </StyledPaper>
      </StyledContainer>
    </ThemeProvider>
  );
}