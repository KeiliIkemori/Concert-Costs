import { AddConcertForm } from "@/components/AddConcertForm";

export default function AddConcertPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Add Concert</h1>
      <p className="text-base-content/70 mb-6">
        Log a show you went to — costs and fun rating included.
      </p>
      <AddConcertForm />
    </div>
  );
}
