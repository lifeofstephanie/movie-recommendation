export function AuthLayout({ children, title }) {
  return (
    <div className="page-width flex justify-center py-12 sm:py-20">
      <section className="surface w-full max-w-md p-6 sm:p-9">
        <h1 className="page-title text-center">{title}</h1>
        {children}
      </section>
    </div>
  );
}
