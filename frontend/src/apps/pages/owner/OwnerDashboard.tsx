import React, { useEffect, useState } from "react";
import {
  IconButton,
  Divider,
  Box,
  Rating,
} from "@mui/material";
import { Settings as SettingsIcon } from "@mui/icons-material";
import GeneralTable from "../../components/GenTable";
import ApiClient from "../../api/apiClient";
import Settings from "../../components/Settings";
import { useNavigate } from "react-router-dom";

export const OwnerDashboard: React.FC = () => {
  const [owner, setOwner] = useState<any>(null);
  const [ratings, setRatings] = useState<any[]>([]);
  const [avgRating, setAvgRating] = useState<any>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const apiClient = new ApiClient();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setOwner(JSON.parse(storedUser));
      console.log("Owner from localStorage:", JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!owner?.id) return;
      console.log("fetchData running with owner:", owner);
      try {
        setLoading(true);
        setMessage("");
        console.log("Calling getStoreRatings with storeId:", owner.id);
        const resRatings = await apiClient.getStoreRatings(owner.id);
        console.log("Ratings response:", resRatings);
        console.log("Calling getStoreAverageRating with storeId:", owner.id);
        const resAvg = await apiClient.getStoreAverageRating(owner.id);
        console.log("Average response:", resAvg);


        setRatings(resRatings || []);
        setAvgRating(resAvg);
      } catch (err: any) {
        setMessage(err.response?.data?.message || "Error fetching ratings");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (owner) fetchData();
  }, [owner]);

  // ✅ Password update
  const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
    try {
      setLoading(true);
      setMessage("");
      await apiClient.updatePassword(owner.id, currentPassword, newPassword);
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
    navigate("/");
  };


  const ratingColumns = [
    { dataIndex: "user_id", key: "user_id", title: "User ID", width: 100 },
    { dataIndex: "user_name", key: "user_name", title: "Name", width: 200 },
    { dataIndex: "user_email", key: "user_email", title: "Email", width: 250 },
    {
      dataIndex: "rating",
      key: "rating",
      title: "Rating",
      width: 150,
      render: (value: number) => (
        <Rating name="user-rating" value={value} readOnly />
      ),
    },
  ];

  if (!owner) return <p>Loading owner data...</p>;

  return (
    <div style={{ padding: "20px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <h1>Welcome, {owner.name} 👋</h1>
          <p><strong>Email:</strong> {owner.email}</p>
          <p><strong>Store ID:</strong> {owner.id}</p>
          <p><strong>Role:</strong> {owner.role}</p>
          {avgRating && (
            <p>
              <strong>Average Rating:</strong> {avgRating.avg_rating || "N/A"} ⭐ (
              {avgRating.total_ratings} reviews)
            </p>
          )}
        </div>
        <IconButton onClick={() => setSettingsOpen(true)}>
          <SettingsIcon />
        </IconButton>
      </div>

      <Divider style={{ margin: "20px 0" }} />

      {/* Ratings Table */}
      <Box sx={{ height: 500, width: "100%" }}>
        <GeneralTable
          rows={ratings}
          columns={ratingColumns}
          loading={loading}
          totalRecords={ratings.length}
          page={1}
          pageSize={10}
          onPaginationChange={() => { }}
          tableName="User Ratings for Your Store"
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
        user={owner}
        loading={loading}
      />
    </div>
  );
};
