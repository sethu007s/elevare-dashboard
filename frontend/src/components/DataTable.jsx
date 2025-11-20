// src/components/DataTable.jsx
import React from "react";
import MaterialTable from "material-table";

const DataTable = ({ data, columns, title }) => {
  return (
    <MaterialTable
      title={title || ""}
      columns={columns}
      data={data}
      options={{
        search: true,
        paging: true,
        sorting: true,
        exportButton: true,
        headerStyle: {
          backgroundColor: "#1976d2",
          color: "#FFF"
        },
      }}
    />
  );
};

export default DataTable;
