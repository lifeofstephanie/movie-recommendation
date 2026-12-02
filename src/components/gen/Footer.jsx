const Footer = () => {
  const date = new Date().getFullYear();
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--surface)] py-6">
      <div className="page-width text-sm text-slate-600">
        <p>&copy; {date} MovieMate. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
