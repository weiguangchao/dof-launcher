import { useEffect, useState } from "react";

const MAX_LINE = 2;
const MAX_CHAR_PER_LINE = 30;

const MessageAlert: React.FC<{ message: string; success: boolean }> = ({
  message,
  success,
}) => {
  const [msg, setMsg] = useState(message);

  useEffect(() => {
    let msg0 = "";
    // 最多展示三行
    for (let i = 0, j = 0; j < MAX_LINE; i += MAX_CHAR_PER_LINE, j++) {
      msg0 += message.slice(i, i + MAX_CHAR_PER_LINE - 1) + "\n";
    }
    if (msg0.length > 0) {
      msg0 = msg0.slice(0, -1);
    }
    if (msg0) {
      setMsg(msg0);
    }
  });

  return (
    <div className={`alert mt-4 ${success ? "alert-success" : "alert-error"}`}>
      <span>{msg}</span>
    </div>
  );
};

export default MessageAlert;
