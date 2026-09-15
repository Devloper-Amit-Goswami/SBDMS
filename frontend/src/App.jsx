import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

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
          <h2 className="text-3xl font-bold text-gray-800">
            Welcome to SBDMS
          </h2>

          <p className="mt-4 max-w-2xl text-gray-600">
            A centralized platform for managing blood donors, blood requests,
            hospitals, blood banks, donations, inventory, notifications,
            reminders, and location-aware donor matching.
          </p>

          <Link
            to="/about"
            className="mt-6 inline-block rounded-md bg-red-600 px-5 py-2 text-white hover:bg-red-700"
          >
            About SBDMS
          </Link>
        </div>
      </main>
    </div>
  );
}

function About() {
  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <div className="mx-auto max-w-3xl rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-800">
          About SBDMS
        </h1>

        <p className="mt-4 text-gray-600">
          Smart Blood Donation Management System is an MCA project designed
          to improve coordination between donors, hospitals, and blood banks.
        </p>

        <Link
          to="/"
          className="mt-6 inline-block text-red-600 hover:underline"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;