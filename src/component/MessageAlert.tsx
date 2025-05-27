import { useEffect, useState } from "react";

const MAX_LINE_LENGTH = 125;

const MessageAlert: React.FC<{ message: string; success: boolean }> = ({
  message,
  success,
}) => {
  const [msg, setMsg] = useState(message);

  const formatMessage = (message: string) => {
    if (message.length <= MAX_LINE_LENGTH) {
      return message;
    }

    return message.slice(0, MAX_LINE_LENGTH);
  };

  useEffect(() => {
    setMsg(formatMessage(message));
  });

  return (
    <div
      className={`alert mt-4 break-words whitespace-pre-wrap ${
        success ? "alert-success" : "alert-error"
      }`}
    >
      <span>{msg}</span>
    </div>
  );
};

export default MessageAlert;
