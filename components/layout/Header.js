export default function Header({ title }) {
  return (
    <header className="border-b border-[#e5e5e5] px-8 py-6">
      <h1 className="text-2xl font-bold text-[#111111]">
        {title || "Dashboard"}
      </h1>
    </header>
  );
}
