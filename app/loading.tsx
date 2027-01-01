export default function Loading() {
  return (
    <div className="flex h-screen items-center justify-center">
      <output
        className="block h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-primary"
        aria-label="Loading"
      />
    </div>
  );
}
