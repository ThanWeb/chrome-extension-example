function App(): React.ReactElement {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-bold">SOAP Notes</h1>

      <form className="space-y-4">
        <div>
          <label htmlFor="subjective" className="mb-1 block text-sm font-semibold">
            Subjective
          </label>
          <textarea
            id="subjective"
            name="subjective"
            rows={4}
            className="w-full rounded-md border border-gray-300 p-3"
            placeholder="Enter subjective notes..."
          />
        </div>

        <div>
          <label htmlFor="objective" className="mb-1 block text-sm font-semibold">
            Objective
          </label>
          <textarea
            id="objective"
            name="objective"
            rows={4}
            className="w-full rounded-md border border-gray-300 p-3"
            placeholder="Enter objective notes..."
          />
        </div>

        <div>
          <label htmlFor="assesment" className="mb-1 block text-sm font-semibold">
            Assesment
          </label>
          <textarea
            id="assesment"
            name="assesment"
            rows={4}
            className="w-full rounded-md border border-gray-300 p-3"
            placeholder="Enter assesment notes..."
          />
        </div>

        <div>
          <label htmlFor="planning" className="mb-1 block text-sm font-semibold">
            Planning
          </label>
          <textarea
            id="planning"
            name="planning"
            rows={4}
            className="w-full rounded-md border border-gray-300 p-3"
            placeholder="Enter planning notes..."
          />
        </div>
      </form>
    </main>
  );
}

export default App;
