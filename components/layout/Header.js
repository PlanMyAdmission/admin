export default function Header({ title }) {
  return (
    <header className="border-b border-[#e5e5e5] px-4 py-4 sm:px-6 lg:px-8">
      <h1 className="text-xl font-bold text-[#111111] sm:text-2xl">
        {title || "Dashboard"}
      </h1>
    </header>
  );
}
