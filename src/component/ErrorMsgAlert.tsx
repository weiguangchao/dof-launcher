const ErrorMsgAlert: React.FC<{ errorMsg: string }> = ({ errorMsg }) => {
  return (
    <div className="alert alert-error mt-4">
      <span>{errorMsg}</span>
    </div>
  );
};

export default ErrorMsgAlert;
