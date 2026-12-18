import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-16 text-[#171a3d]">
      <p className="text-xs font-bold uppercase tracking-wider text-[#6e2336]">
        404 · Flatline
      </p>
      <h1 className="mt-2 text-3xl font-bold">This page is missing</h1>
      <p className="mt-2 text-sm text-slate-600">
        The line flatlined on this route.
      </p>
      <Link href="/" className="mt-6 font-bold underline text-[#2b3bd6]">
        Back to home
      </Link>
    </main>
  );
}