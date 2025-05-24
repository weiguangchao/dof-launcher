const SuccessMsgAlert: React.FC<{ successMsg: string }> = ({ successMsg }) => {
  return (
    <div className="alert alert-success mt-4">
      <span>{successMsg}</span>
    </div>
  );
};

export default SuccessMsgAlert;
