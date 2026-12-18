"use client";

import { useState } from "react";

interface RoleItem {
  id: string;
  title: string;
  period: string;
  subtitle?: string;
  detail: string;
}

export default function WorkHistoryAccordion({ roles }: { roles: RoleItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="divide-y divide-[#171a3d]/15 border-y border-[#171a3d]/15">
      {roles.map((role) => {
        const isOpen = openId === role.id;
        return (
          <div key={role.id} className="py-3.5">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : role.id)}
              className="flex w-full items-baseline justify-between gap-4 text-left font-bold"
            >
              <span>{role.title}</span>
              <span className="text-xs font-normal text-slate-500">
                {role.period}
              </span>
            </button>
            {role.subtitle && (
              <p className="mt-1 text-xs text-slate-600">{role.subtitle}</p>
            )}
            {isOpen && (
              <p className="mt-2 text-sm text-[#171a3d]/85">{role.detail}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}