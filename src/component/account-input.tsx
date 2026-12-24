import React, { useEffect, useRef, useState } from "react";

import type { SavedAccount } from "../service/accounts";

interface AccountInputProps {
  id: string;
  accounts: SavedAccount[];
  value: string;
  onChange: (username: string) => void;
  onSelect: (account: SavedAccount) => void;
  onRemove: (account: SavedAccount) => void;
}

type OpenMode = "closed" | "all" | "filtered";

const AccountInput: React.FC<AccountInputProps> = ({
  id,
  accounts,
  value,
  onChange,
  onSelect,
  onRemove,
}) => {
  const [mode, setMode] = useState<OpenMode>("closed");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const options =
    mode === "filtered"
      ? accounts.filter((account) => account.username.includes(value))
      : accounts;
  const isOpen = mode !== "closed" && options.length > 0;
  const listId = `${id}-list`;

  useEffect(() => {
    const closeWhenOutside = (e: Event) => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) {
        setMode("closed");
      }
    };
    document.addEventListener("pointerdown", closeWhenOutside);
    document.addEventListener("focusin", closeWhenOutside);
    return () => {
      document.removeEventListener("pointerdown", closeWhenOutside);
      document.removeEventListener("focusin", closeWhenOutside);
    };
  }, []);

  const select = (account: SavedAccount) => {
    setMode("closed");
    inputRef.current?.focus();
    onSelect(account);
  };

  /** 上下键在输入框和各账户之间移动焦点，Esc 收起列表 */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") {
      setMode("closed");
      inputRef.current?.focus();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") {
      return;
    }
    e.preventDefault();
    if (!isOpen) {
      setMode("all");
      return;
    }
    const stops = [
      inputRef.current,
      ...(rootRef.current?.querySelectorAll<HTMLElement>("[data-account]") ??
        []),
    ];
    const step = e.key === "ArrowDown" ? 1 : -1;
    const next = stops.indexOf(e.currentTarget as HTMLInputElement) + step;
    stops[(next + stops.length) % stops.length]?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      <div className="input input-bordered flex w-full items-center pr-1">
        <input
          ref={inputRef}
          id={id}
          type="text"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setMode(e.target.value ? "filtered" : "closed");
            onChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 grow"
          required
        />
        {accounts.length > 0 && (
          <button
            type="button"
            aria-label="选择已保存的账户"
            aria-expanded={isOpen}
            aria-controls={listId}
            onClick={() => {
              setMode(isOpen ? "closed" : "all");
              inputRef.current?.focus();
            }}
            className="btn btn-ghost btn-circle btn-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 9l6 6 6-6"
              />
            </svg>
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id={listId}
          aria-label="已保存的账户"
          className="rounded-field border-base-content/20 bg-base-100 absolute inset-x-0 top-full z-10 mt-1 max-h-56 overflow-y-auto border p-1 shadow-xl"
        >
          {options.map((account) => (
            <li
              key={account.username}
              className="rounded-field hover:bg-base-content/10 has-[[data-account]:focus-visible]:bg-base-content/10 flex items-center"
            >
              <button
                type="button"
                data-account
                onClick={() => select(account)}
                onKeyDown={handleKeyDown}
                className="min-w-0 flex-1 cursor-pointer px-2 py-1.5 text-left"
              >
                <span className="block truncate">{account.username}</span>
                {!account.password && (
                  <span className="text-base-content/60 block text-xs">
                    未保存密码
                  </span>
                )}
              </button>
              <button
                type="button"
                aria-label={`移除 ${account.username}`}
                onClick={() => {
                  inputRef.current?.focus();
                  onRemove(account);
                }}
                className="btn btn-ghost btn-circle btn-sm"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AccountInput;
