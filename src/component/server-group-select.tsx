import React from "react";

import type { ServerGroups } from "../hook/use-server-groups";

interface ServerGroupSelectProps {
  id: string;
  serverGroups: ServerGroups;
  disabled: boolean;
  onChange: () => void;
}

const ServerGroupSelect: React.FC<ServerGroupSelectProps> = ({
  id,
  serverGroups: { error, groups, selected, select, reload },
  disabled,
  onChange,
}) => {
  if (error) {
    return (
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="text-error min-w-0 text-sm break-words">
          大区列表加载失败: {error}
        </span>
        <button
          type="button"
          onClick={reload}
          className="btn btn-ghost btn-sm shrink-0"
        >
          重试
        </button>
      </div>
    );
  }
  if (groups.length === 0) {
    return null;
  }

  return (
    <div className="form-control mb-4 w-full">
      <label htmlFor={id} className="label">
        <span className="label-text">大区</span>
      </label>
      <select
        id={id}
        value={selected}
        disabled={disabled}
        onChange={(e) => {
          onChange();
          select(Number(e.target.value));
        }}
        className="select select-bordered w-full"
      >
        {groups.map((group) => (
          <option key={group.id} value={group.id}>
            {group.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ServerGroupSelect;
