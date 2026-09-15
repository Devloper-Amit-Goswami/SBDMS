function Register() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
          Create Account
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          Register for the Smart Blood Donation Management System.
        </p>

        <form className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
              className="w-full rounded-md border border-gray-300 px-4 py-2 outline-none focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;