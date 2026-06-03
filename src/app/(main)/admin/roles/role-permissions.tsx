"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Permission {
  key: string;
  label: string;
  enabled: boolean;
}

export function RolePermissionManager({
  role,
  permissions: initialPermissions,
}: {
  role: string;
  permissions: Permission[];
}) {
  const [permissions, setPermissions] = useState(initialPermissions);

  async function handleToggle(key: string, enabled: boolean) {
    setPermissions((prev) =>
      prev.map((p) => (p.key === key ? { ...p, enabled } : p))
    );

    try {
      const res = await fetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, permission: key, enabled }),
      });

      if (!res.ok) {
        toast.error("更新失败");
        // Revert
        setPermissions((prev) =>
          prev.map((p) => (p.key === key ? { ...p, enabled: !enabled } : p))
        );
      } else {
        toast.success("权限已更新");
      }
    } catch {
      toast.error("网络错误");
      setPermissions((prev) =>
        prev.map((p) => (p.key === key ? { ...p, enabled: !enabled } : p))
      );
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {permissions.map((perm) => (
        <div
          key={perm.key}
          className="flex items-center justify-between p-3 rounded-lg border"
        >
          <Label htmlFor={`${role}-${perm.key}`} className="text-sm">
            {perm.label}
          </Label>
          <Switch
            id={`${role}-${perm.key}`}
            checked={perm.enabled}
            onCheckedChange={(checked) => handleToggle(perm.key, checked)}
          />
        </div>
      ))}
    </div>
  );
}
