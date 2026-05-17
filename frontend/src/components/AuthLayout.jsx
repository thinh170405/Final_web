export default function AuthLayout({ title, children, footer }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">📝</div>
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
        {children}
        {footer && <div className="mt-6 text-sm text-center text-gray-600 dark:text-gray-400">{footer}</div>}
      </div>
    </div>
  );
}
