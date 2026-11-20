function StatusBadge({ status }) {
  let statusText = "";
  let statusClass = "";

  if (status === 0) {
    statusText = "Pending";
    statusClass = "pending";
  } else if (status === 1) {
    statusText = "Completed";
    statusClass = "completed";
  } else if (status === 2) {
    statusText = "Canceled";
    statusClass = "canceled";
  } else {
    statusText = "Unknown";
    statusClass = "unknown";
  }

  return (
    <span className={`status-badge ${statusClass}`}>
      {statusText}
    </span>
  );
}

export default StatusBadge;