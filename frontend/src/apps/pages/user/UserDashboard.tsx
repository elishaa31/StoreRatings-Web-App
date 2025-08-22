import React, { useEffect, useState } from "react";
import {
  IconButton,
  Divider,
  Box,
  Rating,
  TextField,
} from "@mui/material";
import { Settings as SettingsIcon } from "@mui/icons-material";
import GeneralTable from "../../components/GenTable";
import ApiClient from "../../api/apiClient";
import Settings from "../../components/Settings";
import { useNavigate } from "react-router-dom";

export const UserDashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [stores, setStores] = useState<any[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [filteredStores, setFilteredStores] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalStores, setTotalStores] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const apiClient = new ApiClient();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setMessage("");

        const resStores = await apiClient.getStores(currentPage, pageSize);
        setStores(resStores.stores || []);
        setFilteredStores(resStores.stores || []);
        setTotalStores(resStores.pagination?.total || 0);

        const resRatings = await apiClient.getRatings();
        console.log("Ratings response:", resRatings);

        const ratingMap: Record<string, number> = {};
        if (resRatings.stores && Array.isArray(resRatings.stores)) {
          resRatings.stores.forEach((store: any) => {
            if (store.userRating !== null && store.userRating !== undefined) {
              ratingMap[store.id] = Number(store.userRating);
            }
          });
        }
        setRatings(ratingMap);
      } catch (err: any) {
        setMessage(err.response?.data?.message || "Error fetching data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user, currentPage, pageSize]);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredStores(stores);
    } else {
      const lower = searchQuery.toLowerCase();
      setFilteredStores(
        stores.filter(
          (s) =>
            s.name.toLowerCase().includes(lower) ||
            s.address.toLowerCase().includes(lower)
        )
      );
    }
  }, [searchQuery, stores]);

  const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
    try {
      setLoading(true);
      setMessage("");
      await apiClient.updatePassword(user.id, currentPassword, newPassword);
      setMessage("Password updated successfully!");
      setSettingsOpen(false);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Error updating password");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  const handleRatingChange = async (storeId: string, value: number | null) => {
    if (!value) return;
    try {
      await apiClient.updateRating(storeId, value);
      setRatings((prev) => ({ ...prev, [storeId]: value }));
    } catch (err: any) {
      console.error("Error updating rating:", err);
      setMessage("Failed to update rating");
    }
  };

  const storeColumns = [
    { dataIndex: "id", key: "id", title: "ID", width: 80, align: "center" as const },
    { dataIndex: "name", key: "name", title: "Store Name", width: 200 },
    { dataIndex: "address", key: "address", title: "Address", width: 300 },
    {
      dataIndex: "rating",
      key: "rating",
      title: "Your Rating",
      width: 200,
      render: (_: any, record: any) => (
        <Rating
          name={`rating-${record.id}`}
          value={ratings[record.id] || 0}
          onChange={(_, value) => handleRatingChange(record.id, value)}
          precision={1}
        />
      ),
    },
  ];

  if (!user) return <p>Loading user data...</p>;

  return (
    <div style={{ padding: "20px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <h1>Welcome, {user.name} 👋</h1>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Address:</strong> {user.address}</p>
          <p><strong>Role:</strong> {user.role}</p>
        </div>
        <IconButton onClick={() => setSettingsOpen(true)}>
          <SettingsIcon />
        </IconButton>
      </div>

      <Divider style={{ margin: "20px 0" }} />

      {/* Search Bar */}
      <TextField
        fullWidth
        label="Search stores by name or address"
        variant="outlined"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{ marginBottom: "20px" }}
      />

      {/* Stores Table */}
      <Box sx={{ height: 500, width: "100%" }}>
        <GeneralTable
          rows={filteredStores}
          columns={storeColumns}
          loading={loading}
          totalRecords={totalStores}
          page={currentPage}
          pageSize={pageSize}
          onPaginationChange={(page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          }}
          tableName="Registered Stores"
          footer={true}
        />
      </Box>

      {message && <p className="message">{message}</p>}

      {/* Settings Modal */}
      <Settings
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onPasswordChange={handlePasswordChange}
        onLogout={handleLogout}
        user={user}
        loading={loading}
      />
    </div>
  );
};
