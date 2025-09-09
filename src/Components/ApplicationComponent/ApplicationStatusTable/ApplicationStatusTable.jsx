import React from "react";
import { useNavigate } from "react-router-dom";
import ApplicationStatusDataTable from "../../../Widgets/ApplicationStatusDataTable/ApplicationStatusDataTable";
import styles from "./ApplicationStatusTable.module.css";

const ApplicationStatusTable = ({ filteredData, setData, pageIndex, setPageIndex }) => {
  const navigate = useNavigate();
  const pageSize = 10;

  const columns = React.useMemo(
    () => [
      { accessorKey: "applicationNo", header: "Application No" },
      { accessorKey: "pro", header: "PRO" },
      { accessorKey: "campus", header: "Campus" },
      { accessorKey: "dgm", header: "DGM" },
      { accessorKey: "zone", header: "Zone" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const backendStatus = row?.original?.status ?? "";
          const normalizedStatus = backendStatus.toLowerCase().trim();
          let displayStatus = "";
          switch (normalizedStatus) {
            case "not confirmed":
              displayStatus = "Sold";
              break;
            case "available":
            case "withpro":
            case "with pro":
            case "with_pro":
              displayStatus = "With PRO";
              break;
            case "confirmed":
            case "approved":
              displayStatus = "Confirmed";
              break;
            case "unsold":
            case "not sold":
            case "notsold":
            case "un sold":
              displayStatus = "Unsold";
              break;
            case "damaged":
            case "broken":
              displayStatus = "Damaged";
              break;
            default:
              displayStatus =
                backendStatus.charAt(0).toUpperCase() + backendStatus.slice(1).toLowerCase();
              break;
          }
          return (
            <span
              className={`${styles.Application_Status_Table_status_badge} ${
                styles[displayStatus.replace(/\s+/g, "").toLowerCase()] || ""
              }`}
            >
              {displayStatus}
            </span>
          );
        },
      },
    ],
    [styles]
  );

  const unwrapRow = (rowOrRowObject) => rowOrRowObject?.original ?? rowOrRowObject ?? {};
  const extractId = (rowObj) => rowObj?.applicationNo ?? rowObj?.id ?? null;

  const handleSelectRow = (row, checked) => {
    const rowObj = unwrapRow(row);
    const idToToggle = extractId(rowObj);
    if (idToToggle == null) return;
    setData((prevData) =>
      prevData.map((item) => {
        const itemId = extractId(item);
        if (itemId === idToToggle) {
          return { ...item, isSelected: checked };
        }
        return item;
      })
    );
  };

  const handleNavigateToSale = (row) => {
    const id = extractId(unwrapRow(row));
    if (id != null) navigate(`/application/${id}/sale`);
  };

  const handleNavigateToConfirmation = (row) => {
    const id = extractId(unwrapRow(row));
    if (id != null) navigate(`/application/${id}/confirmation`);
  };

  const handleNavigateToDamage = (row) => {
    const rowObj = unwrapRow(row);
    const id = extractId(rowObj);
    if (id != null) {
      navigate(`/application/${id}/damaged`, {
        state: { 
          initialValues: {
            applicationNo: rowObj.applicationNo || "",
            zoneName: rowObj.zone || "",
            campusName: rowObj.campus || "",
            proName: rowObj.pro || "",
            dgmName: rowObj.dgm || "",
            status: rowObj.status || "",
            reason: rowObj.reason || "", // Add reason if available in your data
          }
        },
      });
    }
  };

  const paginatedData = filteredData.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  return (
    <div className={styles.Application_Status_Table_application_status_table}>
      <ApplicationStatusDataTable
        columns={columns}
        data={paginatedData}
        onSelectRow={handleSelectRow}
        onNavigateToSale={handleNavigateToSale}
        onNavigateToConfirmation={handleNavigateToConfirmation}
        onNavigateToDamage={handleNavigateToDamage}
        pageIndex={pageIndex}
        setPageIndex={setPageIndex}
        pageSize={pageSize}
        totalData={filteredData.length}
      />
    </div>
  );
};

export default ApplicationStatusTable;