import { buttonStyles } from "../lib/ui.js";

/** Grey poster shapes while movies load, so the page does not jump when they arrive. */
export function LoadingGrid({ count = 10 }) {
  return (
    <div role="status" aria-label="Loading movies">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="animate-pulse motion-reduce:animate-none">
            <div className="aspect-[2/3] rounded-[3px] bg-surface" />
            <div className="mt-3 h-4 w-3/4 rounded bg-surface" />
            <div className="mt-2 h-3 w-1/2 rounded bg-surface" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Empty lists and errors: say what happened and what to do next. */
export function Message({ title, children, action, isError = false }) {
  return (
    <div
      role={isError ? "alert" : undefined}
      className="rounded-lg bg-surface/60 px-6 py-12 text-center"
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      {children && (
        <p className={`mx-auto mt-2 max-w-md ${isError ? "text-primary-text" : "text-muted"}`}>
          {children}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <Message
      title="This could not be loaded"
      isError
      action={
        <button type="button" onClick={onRetry} className={buttonStyles.quiet}>
          Try again
        </button>
      }
    >
      {error.message}
    </Message>
  );
}
