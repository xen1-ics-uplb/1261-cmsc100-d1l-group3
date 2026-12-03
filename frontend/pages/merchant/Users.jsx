import { useState } from "react";
import MerchantLayout from "../../components/layouts/MerchantLayout";
import DataTable from "../../components/common/DataTables";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";

function Users({ users, onPromoteUser, onNavigate }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [promoteUser, setPromoteUser] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const filteredUsers = users.filter((user) => {
    if (filter === "all") {
      return true;
    }

    return user.userType === filter;
  });

  function getFullName(user) {
    return [
      user.firstName,
      user.middleName,
      user.lastName
    ].filter(Boolean).join(" ");
  }

  async function handlePromote() {
    if (!promoteUser || promoteUser.userType !== "customer") {
      return;
    }

    setError(null);
    setSubmitting(true);
    setPromoteUser(null);
    setSelectedUser(null);
    try {
      const errMessage = await onPromoteUser(promoteUser);
      if (errMessage) {
        setError(errMessage);
        return;
      }

      setSelectedUser((prev) =>
        prev && prev._id === promoteUser._id
          ? { ...prev, userType: "merchant"}
          : null
      );
      setPromoteUser(null);
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    {
      key: "name",
      label: "Name",
      render: (user) => getFullName(user)
    },
    { key: "email", label: "Email" },
    {
      key: "userType",
      label: "Account Type",
      render: (user) =>
        user.userType === "merchant" ? "Merchant" : "Customer"
    },
    {
      key: "actions",
      label: "Action",
      render: (user) => (
        <Button
          variant="secondary"
          onClick={() => setSelectedUser(user)}
        >
          View Details
        </Button>
      )
    }
  ];

  return (
    <MerchantLayout
      activePage="users"
      onNavigate={onNavigate}
    >
      <div className="merchant-page">
        <div className="merchant-page-header">
          <h1>Users</h1>
        </div>

        <div className="merchant-filter">
          <label htmlFor="userFilter">Filter by account type:</label>

          <select
            id="userFilter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All Users</option>
            <option value="customer">Customers</option>
            <option value="merchant">Merchants</option>
          </select>
        </div>

        <DataTable columns={columns} data={filteredUsers} />

        {selectedUser && (
          <div className="user-details">
            <h2>User Details</h2>

            <p><strong>Name:</strong> {getFullName(selectedUser)}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Account Type:</strong> {selectedUser.userType}</p>

            <div className="merchant-form-actions">
              {selectedUser.userType === "customer" && (
                <Button onClick={() => setPromoteUser(selectedUser)}>
                  Promote to Merchant
                </Button>
              )}

              <Button
                variant="secondary"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}

        <Modal
          isOpen={promoteUser !== null}
          title="Promote User"
          message={
            promoteUser
              ? `Promote ${getFullName(promoteUser)} to merchant?`
              : ""
          }
          onConfirm={handlePromote}
          onClose={() => setPromoteUser(null)}
        />
      </div>
    </MerchantLayout>
  );
}

export default Users;