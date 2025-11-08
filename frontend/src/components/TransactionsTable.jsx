import React from "react";
import { Table, Tag, Tooltip } from "antd";
import dayjs from "dayjs";
import { TYPE_LABEL_FR, STATUS_LABEL_FR } from "../data/mockTransactions";

const statusColor = {
  completed: "green",
  pending: "gold",
  failed: "red",
  cancelled: "red",
};

export default function TransactionsTable({ data, loading }) {
  const columns = [
    {
      title: "ID Transaction",
      dataIndex: "id",
      key: "id",
      width: 80,
      render: (value) => (
        <span style={{ 
          fontFamily: "monospace", 
          fontSize: "12px", 
          color: "#666",
          backgroundColor: "#f5f5f5",
          padding: "4px 8px",
          borderRadius: "4px"
        }}>
          {value}
        </span>
      ),
    },
    {
      title: "Date",
      dataIndex: "transaction_date",
      key: "transaction_date",
      width: 180,
      render: (value) => (
        <div style={{ fontWeight: 500 }}>
          {dayjs(value).format("DD/MM/YYYY")}
          <br />
          <span style={{ fontSize: "12px", color: "#666" }}>
            {dayjs(value).format("HH:mm:ss")}
          </span>
        </div>
      ),
      sorter: (a, b) => dayjs(a.transaction_date).valueOf() - dayjs(b.transaction_date).valueOf(),
      defaultSortOrder: "descend",
    },
    {
      title: "Expéditeur",
      dataIndex: "sender",
      key: "sender",
      width: 120,
      render: (value) => (
        <span style={{ fontWeight: 500, color: "#1f1f1f" }}>
          {value}
        </span>
      ),
    },
    {
      title: "Destinataire",
      dataIndex: "receiver",
      key: "receiver",
      width: 120,
      render: (value) => (
        <span style={{ fontWeight: 500, color: "#1f1f1f" }}>
          {value}
        </span>
      ),
    },
    {
      title: "Montant",
      dataIndex: "amount",
      key: "amount",
      width: 140,
      align: "right",
      render: (v, record) => (
        <span style={{ fontWeight: 600, fontSize: "14px" }}>
          {v.toLocaleString("fr-FR", { style: "currency", currency: record.currency || "MRU" })}
        </span>
      ),
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: "Type",
      dataIndex: "transaction_type",
      key: "transaction_type",
      width: 140,
      render: (value) => (
        <Tag 
          color="blue" 
          style={{ 
            fontWeight: 500, 
            borderRadius: "4px",
            border: "none"
          }}
        >
          {TYPE_LABEL_FR[value] || value}
        </Tag>
      ),
      filters: [],
    },
    {
      title: "Statut",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (value) => (
        <Tag 
          color={statusColor[value] || "default"} 
          style={{ 
            fontWeight: 500, 
            borderRadius: "4px",
            border: "none",
            minWidth: "60px",
            textAlign: "center"
          }}
        >
          {STATUS_LABEL_FR[value] || value}
        </Tag>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      width: 200,
      render: (value) => (
        <Tooltip title={value}>
          <span style={{ 
            color: "#1f1f1f",
            display: "block",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}>
            {value}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "Code",
      dataIndex: "code",
      key: "code",
      width: 160,
      render: (value) => (
        <span style={{ 
          fontFamily: "monospace", 
          fontSize: "12px", 
          color: "#666",
          backgroundColor: "#f5f5f5",
          padding: "2px 6px",
          borderRadius: "4px"
        }}>
          {value}
        </span>
      ),
    },
  ];

  return (
    <Table
      rowKey={(r) => r.id}
      columns={columns}
      dataSource={data}
      loading={loading}
      size="middle"
      pagination={{ 
        pageSize: 20, 
        showSizeChanger: false, 
        showQuickJumper: false,
        showTotal: (total, range) => `${range[0]}-${range[1]} sur ${total} transactions`,
        style: { marginTop: "16px" }
      }}
      style={{
        borderRadius: "8px",
        overflow: "hidden"
      }}
    />
  );
}

