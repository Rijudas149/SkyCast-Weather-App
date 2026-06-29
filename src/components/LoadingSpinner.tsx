interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = 'Loading weather...' }: LoadingSpinnerProps) {
  return (
    <div className="loading-spinner" role="status" aria-live="polite">
      <div className="loading-spinner__rings">
        <span />
        <span />
        <span />
      </div>
      <p>{message}</p>
    </div>
  );
}
