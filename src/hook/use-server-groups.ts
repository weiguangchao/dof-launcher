import { useCallback, useEffect, useRef, useState } from "react";

import { configService } from "../service/config";
import { pickServerGroup } from "../service/server-groups";
import type { ServerGroup } from "../service/server-groups";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; groups: ServerGroup[]; selected?: number };

export interface ServerGroups {
  isLoading: boolean;
  error?: string;
  groups: ServerGroup[];
  selected?: number;
  select: (id: number) => void;
  reload: () => void;
}

const loadServerGroups = async (): Promise<State> => {
  try {
    const { default: loginService } = await import("../service/login");
    const [groups, savedId] = await Promise.all([
      loginService.getServerGroups(),
      configService.getServerGroup(),
    ]);
    return {
      kind: "ready",
      groups,
      selected: pickServerGroup(groups, savedId),
    };
  } catch (error) {
    return {
      kind: "error",
      message: error instanceof Error ? error.message : "网络错误",
    };
  }
};

export const useServerGroups = (): ServerGroups => {
  const [state, setState] = useState<State>({ kind: "loading" });
  const lastRequestRef = useRef(0);

  const load = useCallback(async () => {
    lastRequestRef.current += 1;
    const request = lastRequestRef.current;
    const loaded = await loadServerGroups();
    // 只采用最后一次请求的结果，避免旧网关的列表覆盖新网关的
    if (request === lastRequestRef.current) {
      setState(loaded);
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      lastRequestRef.current += 1;
    };
  }, [load]);

  const reload = useCallback(() => {
    setState({ kind: "loading" });
    void load();
  }, [load]);

  const select = useCallback((id: number) => {
    setState((previous) =>
      previous.kind === "ready" ? { ...previous, selected: id } : previous
    );
    const save = async () => {
      try {
        await configService.saveServerGroup(id);
      } catch {
        // The choice still applies now; it is just not remembered.
      }
    };
    void save();
  }, []);

  return {
    isLoading: state.kind === "loading",
    error: state.kind === "error" ? state.message : undefined,
    groups: state.kind === "ready" ? state.groups : [],
    selected: state.kind === "ready" ? state.selected : undefined,
    select,
    reload,
  };
};
