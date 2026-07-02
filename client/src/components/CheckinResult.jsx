import { FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';

export default function CheckinResult({ result }) {
  if (!result) return null;

  const { status, data, checkedInAt } = result;
  const isDuplicate = status === 'duplicate';
  const isSuccess = status === 'success';

  return (
    <div className={`checkin-result ${isSuccess ? 'success' : isDuplicate ? 'warning' : 'error'}`}>
      {isSuccess && (
        <>
          <FiCheckCircle className="result-icon" aria-hidden />
          <h2>{data.name} — ВХОД РАЗРЕШЁН</h2>
        </>
      )}
      {isDuplicate && (
        <>
          <FiAlertTriangle className="result-icon" aria-hidden />
          <h2>УЖЕ ПРОШЁЛ</h2>
          <p className="result-time">Время входа: {checkedInAt}</p>
        </>
      )}
      {status === 'error' && (
        <>
          <FiAlertTriangle className="result-icon" aria-hidden />
          <h2>Неверный QR-код</h2>
          <p>{result.message}</p>
        </>
      )}

      {data && (
        <div className="result-details">
          <p><strong>{data.name}</strong></p>
          {data.company && <p>{data.company}</p>}
          {data.email && <p>{data.email}</p>}
          {data.phone && <p>{data.phone}</p>}
        </div>
      )}
    </div>
  );
}
