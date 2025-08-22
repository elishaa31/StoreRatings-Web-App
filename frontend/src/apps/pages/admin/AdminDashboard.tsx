import React, { useEffect, useState } from "react";
import {
  IconButton,
  Divider,
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Popover,
  Button,
} from "@mui/material";
import {
  Settings as SettingsIcon,
  FilterList as FilterIcon,
} from "@mui/icons-material";
import GeneralTable from "../../components/GenTable";
import ApiClient from "../../api/apiClient";
import Settings from "../../components/Settings";
import { useNavigate } from "react-router-dom";
import AddUser from "./AddUser";
import AddStore from "./AddStore";

//  Types 
type AdminStats = {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
};

type StoreRow = {
  id: number | string;
  name: string;
  email: string;
  address: string;
  rating?: number | null;
  avg_rating?: number | null;
  total_ratings?: number | null;
  ratings_count?: number | null;
};

type UserRow = {
  id: number | string;
  name: string;
  email: string;
  address: string;
  role: "admin" | "normal" | "store_owner" | string;
};

type GridFilterItem = {
  columnField: string;
  operatorValue: string;
  value: string;
};

//  Reusable Funnel Filter 
const FunnelFilter: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  options?: { value: string; label: string }[];
}> = ({ label, value, onChange, options }) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [tempValue, setTempValue] = useState(value);

  const open = Boolean(anchorEl);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setTempValue(value);
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  const applyFilter = () => {
    onChange(tempValue);
    handleClose();
  };

  const resetFilter = () => {
    onChange("");
    handleClose();
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      {label}
      <IconButton size="small" onClick={handleOpen}>
        <FilterIcon fontSize="small" />
      </IconButton>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box sx={{ p: 2, width: 220 }}>
          {options ? (
            <TextField
              select
              fullWidth
              label={label}
              size="small"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {options.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <TextField
              fullWidth
              label={`Search ${label}`}
              size="small"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
            />
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2, gap: 1 }}>
            <Button variant="contained" size="small" onClick={applyFilter}>
              Apply
            </Button>
            <Button variant="outlined" size="small" onClick={resetFilter}>
              Reset
            </Button>
          </Box>
        </Box>
      </Popover>
    </Box>
  );
};

//  Main Dashboard 
export const AdminDashboard: React.FC = () => {
  const [admin, setAdmin] = useState<any>(null);

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });

  const [stores, setStores] = useState<StoreRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);

  const [userFilters, setUserFilters] = useState<GridFilterItem[]>([]);
  const [storeFilters, setStoreFilters] = useState<GridFilterItem[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [addStoreOpen, setAddStoreOpen] = useState(false);

  const [userPage, setUserPage] = useState(0);
  const [userPageSize, setUserPageSize] = useState(10);
  const [storePage, setStorePage] = useState(0);
  const [storePageSize, setStorePageSize] = useState(10);
  const [userTotalCount, setUserTotalCount] = useState(0);
  const [storeTotalCount, setStoreTotalCount] = useState(0);

  const apiClient = new ApiClient();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setAdmin(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    if (!admin) return;
    loadAll();
  }, [admin, userFilters, storeFilters, userPage, userPageSize, storePage, storePageSize]);

  const buildFilters = (
    current: GridFilterItem[],
    columnField: string,
    value: string
  ): GridFilterItem[] => {
    const otherFilters = current.filter((f) => f.columnField !== columnField);
    if (!value) return otherFilters;
    return [
      ...otherFilters,
      { columnField, operatorValue: "contains", value: value },
    ];
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      setMessage("");

      const storeRes = await (apiClient as any).getStores(
        storePage + 1,
        storePageSize,
        storeFilters
      );
      const storeRows = storeRes?.results ?? storeRes?.stores ?? [];
      setStores(storeRows);
      setStoreTotalCount(storeRes?.total ?? storeRes?.pagination?.totalStores ?? storeRows.length);

      //  Get Average Ratings for these stores 
      let totalRatingsSum = 0;
      const storeIds = storeRows.map((s: StoreRow) => Number(s.id));
      if (storeIds.length > 0) {
        const ratingsRes = await apiClient.getStoresAverageRatings(storeIds);
        const ratingsData = ratingsRes.stores; // array of stores
        totalRatingsSum = ratingsRes.totalRatingsSum; // overall total

        storeRows.forEach((s: StoreRow) => {
          const r = ratingsData.find((r: any) => r.store_id === Number(s.id));
          s.avg_rating = r?.avg_rating ?? null;
          s.total_ratings = r?.total_ratings ?? 0;
        });
      }

      const userRes = await (apiClient as any).getUsers(
        userPage + 1,
        userPageSize,
        userFilters
      );
      const userRows = userRes?.results ?? userRes?.users ?? [];
      setUsers(userRows);
      setUserTotalCount(userRes?.total ?? userRes?.pagination?.totalUsers ?? userRows.length);

      const totalUsers = userRes?.total ?? userRes?.pagination?.totalUsers ?? userRows.length;
      const totalStores = storeRes?.total ?? storeRes?.pagination?.totalStores ?? storeRows.length;

      const totalRatings = totalRatingsSum;

      setStats({ totalUsers, totalStores, totalRatings });
    } catch (err: any) {
      console.error(err);
      setMessage(err?.response?.data?.message || "Error loading admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleUserPaginationChange = (page: number, pageSize: number) => {
    setUserPage(page - 1);
    setUserPageSize(pageSize);
  };

  const handleStorePaginationChange = (page: number, pageSize: number) => {
    setStorePage(page - 1);
    setStorePageSize(pageSize);
  };

  const handlePasswordChange = async (currentPassword: string, newPassword: string) => {
    try {
      setLoading(true);
      setMessage("");
      await apiClient.updatePassword(admin.id, currentPassword, newPassword);
      setMessage("Password updated successfully!");
      setSettingsOpen(false);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Error updating password");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (data: any) => {
    try {
      setLoading(true);
      const newUser = await apiClient.createUser(data);
      setMessage("User created successfully!");
      setAddUserOpen(false);
      loadAll();
      return newUser;
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Error creating user");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  //  Table Columns 
  const storeColumns = [
    {
      dataIndex: "name",
      key: "name",
      title: (
        <FunnelFilter
          label="Name"
          value={storeFilters.find((f) => f.columnField === "name")?.value || ""}
          onChange={(val) => setStoreFilters(buildFilters(storeFilters, "name", val))}
        />
      ),
      width: 200,
    },
    {
      dataIndex: "email",
      key: "email",
      title: (
        <FunnelFilter
          label="Email"
          value={storeFilters.find((f) => f.columnField === "email")?.value || ""}
          onChange={(val) => setStoreFilters(buildFilters(storeFilters, "email", val))}
        />
      ),
      width: 250,
    },
    {
      dataIndex: "address",
      key: "address",
      title: (
        <FunnelFilter
          label="Address"
          value={storeFilters.find((f) => f.columnField === "address")?.value || ""}
          onChange={(val) => setStoreFilters(buildFilters(storeFilters, "address", val))}
        />
      ),
      width: 300,
    },
    {
      dataIndex: "avg_rating",
      key: "avg_rating",
      title: "Average Rating",
      width: 160,
      render: (value: number | null, row: StoreRow) => {
        const val = Number(value ?? row?.avg_rating ?? 0);
        return <span>{isNaN(val) ? "0.00" : val.toFixed(2)}</span>;
      }
    },
  ];

  const userColumns = [
    {
      dataIndex: "name",
      key: "name",
      title: (
        <FunnelFilter
          label="Name"
          value={userFilters.find((f) => f.columnField === "name")?.value || ""}
          onChange={(val) => setUserFilters(buildFilters(userFilters, "name", val))}
        />
      ),
      width: 200,
    },
    {
      dataIndex: "email",
      key: "email",
      title: (
        <FunnelFilter
          label="Email"
          value={userFilters.find((f) => f.columnField === "email")?.value || ""}
          onChange={(val) => setUserFilters(buildFilters(userFilters, "email", val))}
        />
      ),
      width: 250,
    },
    {
      dataIndex: "address",
      key: "address",
      title: (
        <FunnelFilter
          label="Address"
          value={userFilters.find((f) => f.columnField === "address")?.value || ""}
          onChange={(val) => setUserFilters(buildFilters(userFilters, "address", val))}
        />
      ),
      width: 300,
    },
    {
      dataIndex: "role",
      key: "role",
      title: (
        <FunnelFilter
          label="Role"
          value={userFilters.find((f) => f.columnField === "role")?.value || ""}
          onChange={(val) => setUserFilters(buildFilters(userFilters, "role", val))}
          options={[
            { value: "admin", label: "Admin" },
            { value: "normal", label: "Normal" },
            { value: "store_owner", label: "Store Owner" },
          ]}
        />
      ),
      width: 140,
      render: (val: string) =>
        val === "admin" ? "Admin" : val === "store_owner" ? "Store Owner" : "Normal",
    },
  ];

  if (!admin) return <p>Loading admin data...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Welcome, {admin.name} 👋</h1>
          <p>
            <strong>Email:</strong> {admin.email}
          </p>
          <p>
            <strong>User ID:</strong> {admin.id}
          </p>
          <p>
            <strong>Role:</strong> {admin.role}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Button variant="contained" color="primary" onClick={() => setAddUserOpen(true)}>
            Add User
          </Button>
          <Button variant="contained" color="secondary" onClick={() => setAddStoreOpen(true)}>
            Add Store
          </Button>
          <IconButton onClick={() => setSettingsOpen(true)}>
            <SettingsIcon />
          </IconButton>
        </div>
      </div>

      <Divider style={{ margin: "20px 0" }} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
          gap: 2,
        }}
      >
        <Paper elevation={1} style={{ padding: 16, borderRadius: 12 }}>
          <Typography variant="h6">Total Users</Typography>
          <Typography variant="h4" style={{ marginTop: 8 }}>
            {stats.totalUsers}
          </Typography>
        </Paper>

        <Paper elevation={1} style={{ padding: 16, borderRadius: 12 }}>
          <Typography variant="h6">Total Stores</Typography>
          <Typography variant="h4" style={{ marginTop: 8 }}>
            {stats.totalStores}
          </Typography>
        </Paper>

        <Paper elevation={1} style={{ padding: 16, borderRadius: 12 }}>
          <Typography variant="h6">Total Ratings</Typography>
          <Typography variant="h4" style={{ marginTop: 8 }}>
            {stats.totalRatings}
          </Typography>
        </Paper>
      </Box>

      <Divider style={{ margin: "20px 0" }} />

      {/* STORES TABLE  */}
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Stores
      </Typography>
      <Box sx={{ width: "100%" }}>
        <GeneralTable
          rows={stores}
          columns={storeColumns}
          loading={loading}
          totalRecords={storeTotalCount}
          page={storePage + 1}
          pageSize={storePageSize}
          onPaginationChange={handleStorePaginationChange}
          tableName="Stores"
          footer={true}
        />
      </Box>

      <Divider style={{ margin: "20px 0" }} />

      {/* ---------- USERS TABLE ---------- */}
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Users
      </Typography>
      <Box sx={{ width: "100%" }}>
        <GeneralTable
          rows={users}
          columns={userColumns}
          loading={loading}
          totalRecords={userTotalCount}
          page={userPage + 1}
          pageSize={userPageSize}
          onPaginationChange={handleUserPaginationChange}
          tableName="Users"
          footer={true}
        />
      </Box>

      {message && <p className="message">{message}</p>}

      {addUserOpen && (
        <AddUser
          open={addUserOpen}
          createUser={handleCreateUser}
          onClose={() => setAddUserOpen(false)}
          onUserCreated={() => {
            setMessage("User created successfully!");
            loadAll();
          }}
        />
      )}

      <AddStore
        open={addStoreOpen}
        onClose={() => setAddStoreOpen(false)}
        onStoreCreated={(store) => {
          console.log('New store created:', store);
          loadAll();
        }}
      />

      <Settings
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onPasswordChange={handlePasswordChange}
        onLogout={handleLogout}
        user={admin}
        loading={loading}
      />
    </div>
  );
};

export default AdminDashboard;
