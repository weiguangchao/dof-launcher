const MAX_LINE_LENGTH = 125;

const formatMessage = (text: string): string => {
  if (text.length <= MAX_LINE_LENGTH) {
    return text;
  }

  return text.slice(0, MAX_LINE_LENGTH);
};

const MessageAlert: React.FC<{ message: string; success: boolean }> = ({
  message,
  success,
}) => {
  const msg = formatMessage(message);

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
