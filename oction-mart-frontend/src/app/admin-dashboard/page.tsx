// src/app/AdminDashboardSummary.tsx

"use client";

import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, Chip, Divider,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import ScheduleSendIcon from '@mui/icons-material/ScheduleSend';
import GavelIcon from '@mui/icons-material/Gavel';
import SettingsIcon from '@mui/icons-material/Settings';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// ----------------------------------------------------------------------
// --- MOCK SERVICE & TYPES (To be replaced by your actual imports) ---
// ----------------------------------------------------------------------

// Placeholder for your api instance
const api = {
    get: async (url: string, config?: any) => {
        // Mock data matching the AdminDashboardResponse structure
        if (url === '/admin/dashboard/') {
            return {
                data: {
                    "total_users": 48,
                    "pending_users": 12,
                    "approved_users": 33,
                    "rejected_users": 3,
                    "user_types": {
                        "buyers": 23,
                        "sellers": 6,
                        "auctioneers": 16
                    },
                    "recent_registrations": [
                        { "id": 44, "username": "auction007", "user_type": "auctioneer", "created_at": "2025-09-08T15:07:39.149973Z" },
                        { "id": 39, "username": "auctioneerelectro", "user_type": "auctioneer", "created_at": "2025-09-06T13:10:35.527336Z" },
                        { "id": 38, "username": "auctioneer0", "user_type": "auctioneer", "created_at": "2025-09-02T08:08:35.471377Z" },
                        { "id": 36, "username": "auctioneer55", "user_type": "auctioneer", "created_at": "2025-08-29T08:46:59.305035Z" },
                        { "id": 35, "username": "buyer55", "user_type": "buyer", "created_at": "2025-08-29T08:40:41.405513Z" }
                    ]
                }
            };
        }
        return { data: {} };
    }
};

const authHeaders = (token?: string) =>
  token ? { Authorization: `Token ${token}` } : {};

// Re-defining necessary types for component clarity
export interface UserTypes { buyers: number; sellers: number; auctioneers: number; }
export interface RecentRegistration { id: number; username: string; user_type: string; created_at: string; }

export interface AdminDashboardResponse {
  total_users: number;
  pending_users: number;
  approved_users: number;
  rejected_users: number;
  user_types: UserTypes;
  recent_registrations: RecentRegistration[];
}

export const adminDashboardService = {
  async getAdminDashboard(token?: string): Promise<AdminDashboardResponse> {
    const res = await api.get(`/admin/dashboard/`, {
      headers: authHeaders(token),
    });
    return res.data;
  },
  // ... other service methods are omitted as requested ...
};

// --- Initial State ---
const initialSummary: AdminDashboardResponse = {
    total_users: 0,
    pending_users: 0,
    approved_users: 0,
    rejected_users: 0,
    user_types: { buyers: 0, sellers: 0, auctioneers: 0 },
    recent_registrations: [],
};

// --- Helper Functions ---
const formatDate = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'N/A';
  }
};

const getChipColor = (userType: string) => {
    if (userType === 'seller') return { color: 'info', label: 'Seller' };
    if (userType === 'auctioneer') return { color: 'secondary', label: 'Auctioneer' };
    if (userType === 'buyer') return { color: 'primary', label: 'Buyer' };
    return { color: 'default', label: userType };
}


const AdminDashboardSummary: React.FC = () => {
    // In a real app, this would come from a global state/context
    const mockToken = "admin_token_123"; 

    const [summaryData, setSummaryData] = useState<AdminDashboardResponse>(initialSummary);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const data = await adminDashboardService.getAdminDashboard(mockToken);
                setSummaryData(data);
            } catch (error) {
                console.error("Failed to fetch dashboard summary:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSummary();
    }, []);

    // Helper for navigation (replace console.log with actual router push)
    const handleRedirect = (path: string) => {
        console.log(`Redirecting to: /admin/${path}`);
        // Example: router.push(`/admin/${path}`);
    };

    // --- Loading State ---
    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    // --- Defensive check ---
    const safeRecentRegistrations = Array.isArray(summaryData.recent_registrations) 
        ? summaryData.recent_registrations 
        : [];

    return (
        <Box 
            sx={{ 
                p: { xs: 2, md: 4 }, 
                minHeight: '100vh', 
                bgcolor: 'background.default' 
            }}
        >
            <Typography 
                variant="h3" 
                sx={{ 
                    fontWeight: 700, 
                    color: 'primary.main', 
                    mb: 1 
                }}
            >
                Administrator Overview
            </Typography>
            <Typography 
                variant="subtitle1" 
                color="text.secondary" 
                sx={{ mb: 4 }}
            >
                Quick glance at platform user statistics.
            </Typography>

            {/* --------------------------- NAVIGATION BUTTONS --------------------------- */}
            <Grid container spacing={2} sx={{ mb: 5 }}>
                <Grid item xs={12} sm={4}>
                    <Button 
                        fullWidth 
                        variant="contained" 
                        color="primary" 
                        size="large"
                        onClick={() => handleRedirect('users')}
                        startIcon={<PeopleIcon />}
                        endIcon={<ArrowForwardIcon />}
                    >
                        Users Details
                    </Button>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Button 
                        fullWidth 
                        variant="contained" 
                        color="info" 
                        size="large"
                        onClick={() => handleRedirect('auctions')}
                        startIcon={<GavelIcon />}
                        endIcon={<ArrowForwardIcon />}
                    >
                        Auctions Details
                    </Button>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Button 
                        fullWidth 
                        variant="outlined" 
                        color="secondary" 
                        size="large"
                        onClick={() => handleRedirect('settings')}
                        startIcon={<SettingsIcon />}
                        endIcon={<ArrowForwardIcon />}
                    >
                        Other Dashboards
                    </Button>
                </Grid>
            </Grid>

            <Divider sx={{ mb: 4 }} />

            {/* --------------------------- STATISTICAL CARDS --------------------------- */}
            <Grid container spacing={3} sx={{ mb: 5 }}>
                
                {/* Total Users Card */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card elevation={4} sx={{ borderLeft: '5px solid', borderColor: 'primary.main' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">TOTAL USERS</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{summaryData.total_users}</Typography>
                                </Box>
                                <PeopleIcon color="primary" sx={{ fontSize: 40, opacity: 0.6 }} />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                                Approved: {summaryData.approved_users} | Rejected: {summaryData.rejected_users}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Pending Users Card */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card elevation={4} sx={{ borderLeft: '5px solid', borderColor: 'warning.main' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">PENDING APPROVALS</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>{summaryData.pending_users}</Typography>
                                </Box>
                                <ScheduleSendIcon color="warning" sx={{ fontSize: 40, opacity: 0.6 }} />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                                Immediate action required
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                {/* Approved Users Card (Extra KPI) */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card elevation={4} sx={{ borderLeft: '5px solid', borderColor: 'success.main' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">APPROVED USERS</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>{summaryData.approved_users}</Typography>
                                </Box>
                                <CheckCircleIcon color="success" sx={{ fontSize: 40, opacity: 0.6 }} />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                                Ready for platform engagement
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* User Breakdown Card */}
                <Grid item xs={12} sm={6} md={3}>
                    <Card elevation={4} sx={{ bgcolor: 'grey.100', height: '100%' }}>
                        <CardContent>
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>USER TYPE DISTRIBUTION</Typography>
                            <Grid container spacing={1}>
                                <Grid item><Chip label={`Buyers: ${summaryData.user_types.buyers}`} color="primary" size="small" variant="outlined" /></Grid>
                                <Grid item><Chip label={`Sellers: ${summaryData.user_types.sellers}`} color="info" size="small" variant="outlined" /></Grid>
                                <Grid item><Chip label={`Auctioneers: ${summaryData.user_types.auctioneers}`} color="secondary" size="small" variant="outlined" /></Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            
            {/* --------------------------- RECENT REGISTRATIONS TABLE --------------------------- */}
            <Box>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                    Recent Registrations
                </Typography>
                <TableContainer component={Paper} elevation={3}>
                    <Table size="medium">
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'grey.200' }}>
                                <TableCell sx={{ fontWeight: 'bold' }}>Username</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>User Type</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Registration Date</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {safeRecentRegistrations.map((reg: RecentRegistration) => (
                                <TableRow key={reg.id} hover>
                                    <TableCell>{reg.username}</TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={getChipColor(reg.user_type).label} 
                                            color={getChipColor(reg.user_type).color as 'primary' | 'secondary' | 'info'} 
                                            size="small" 
                                        />
                                    </TableCell>
                                    <TableCell>{formatDate(reg.created_at)}</TableCell>
                                </TableRow>
                            ))}
                            {safeRecentRegistrations.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} align="center">No recent registrations found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
            
        </Box>
    );
};

export default AdminDashboardSummary;