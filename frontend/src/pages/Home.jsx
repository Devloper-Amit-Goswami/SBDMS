function Home() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <h1 className="text-2xl font-bold text-red-600">
            Smart Blood Donation Management System
          </h1>

          <p className="text-sm text-gray-600">
            SBDMS
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-16">
        <div className="rounded-lg bg-white p-10 shadow-sm">
          <h2 className="text-4xl font-bold text-gray-800">
            Give Blood. Save Lives.
          </h2>

          <p className="mt-4 max-w-2xl text-gray-600">
            SBDMS connects blood donors, hospitals, and blood banks through
            efficient blood request management, donor matching, notifications,
            reminders, and blood inventory management.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Home;