import React, { useEffect, useState } from "react";
import { DatePicker, Select, Space, Button } from "antd";
import { FilterOutlined, ReloadOutlined } from "@ant-design/icons";
import { TYPE_LABEL_FR, STATUS_LABEL_FR } from "../data/mockTransactions";

const { RangePicker } = DatePicker;

export default function Filters({
  typeOptions,
  statusOptions,
  partnerOptions,
  value,
  onChange,
  onReset,
  onApply,
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleFieldChange = (field, fieldValue) => {
    setDraft((prev) => ({ ...prev, [field]: fieldValue }));
  };

  const handleApply = () => {
    onChange(draft);
    onApply?.(draft);
  };

  const handleReset = () => {
    const cleared = { dateRange: null, transaction_type: null, status: null, sender_id: null };
    setDraft(cleared);
    onReset?.();
  };

  return (
    <Space wrap size="middle" style={{ width: "100%" }}>
      <RangePicker
        onChange={(dates) => handleFieldChange("dateRange", dates)}
        value={draft.dateRange}
        allowEmpty={[true, true]}
        style={{ minWidth: 280 }}
        placeholder={["Date de début", "Date de fin"]}
      />
      <Select
        style={{ minWidth: 180 }}
        placeholder="Type de transaction"
        allowClear
        options={typeOptions.map((t) => ({ value: t, label: TYPE_LABEL_FR[t] || t }))}
        value={draft.transaction_type || null}
        onChange={(v) => handleFieldChange("transaction_type", v)}
      />
      <Select
        style={{ minWidth: 180 }}
        placeholder="Statut"
        allowClear
        options={statusOptions.map((s) => ({ value: s, label: STATUS_LABEL_FR[s] || s }))}
        value={draft.status || null}
        onChange={(v) => handleFieldChange("status", v)}
      />
      <Select
        style={{ minWidth: 200 }}
        placeholder="Expéditeur"
        allowClear
        options={partnerOptions.map((p) => ({ value: p, label: p }))}
        value={draft.sender_id || null}
        onChange={(v) => handleFieldChange("sender_id", v)}
      />
      <Button 
        type="primary" 
        icon={<FilterOutlined />}
        onClick={handleApply}
        style={{ borderRadius: "6px" }}
      >
        Appliquer
      </Button>
      <Button 
        icon={<ReloadOutlined />}
        onClick={handleReset}
        style={{ borderRadius: "6px" }}
      >
        Réinitialiser
      </Button>
    </Space>
  );
}

