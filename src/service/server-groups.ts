export interface ServerGroup {
  id: number;
  name: string;
}

type Fields = Record<string, unknown>;

const isFields = (input: unknown): input is Fields =>
  typeof input === "object" && input !== null && !Array.isArray(input);

const parseServerGroup = (input: unknown): ServerGroup => {
  if (
    !isFields(input) ||
    typeof input.id !== "number" ||
    typeof input.name !== "string"
  ) {
    throw new Error("服务器响应格式错误");
  }
  return { id: input.id, name: input.name };
};

/** 旧版网关没有大区接口，返回 404，与未配置大区同样视为空列表 */
export const parseServerGroups = (
  status: number,
  body: string
): ServerGroup[] => {
  if (status === 404) {
    return [];
  }
  const envelope: unknown = JSON.parse(body);
  if (
    !isFields(envelope) ||
    envelope.code !== 0 ||
    !Array.isArray(envelope.data)
  ) {
    throw new Error("服务器响应格式错误");
  }
  return envelope.data.map((raw) => parseServerGroup(raw));
};

/** 上次选择的大区可能已从网关移除，此时退回第一个 */
export const pickServerGroup = (
  groups: ServerGroup[],
  savedId?: number
): number | undefined =>
  groups.some((group) => group.id === savedId) ? savedId : groups[0]?.id;
