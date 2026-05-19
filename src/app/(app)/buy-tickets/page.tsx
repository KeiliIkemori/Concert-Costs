import { BuyTicketsPage } from "@/components/BuyTicketsPage";

export default function BuyTicketsRoute() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Buy Tickets</h1>
      <p className="text-base-content/70 mb-6">
        Shop on ticket sites, then we&apos;ll add your show to Upcoming Concerts.
      </p>
      <BuyTicketsPage />
    </div>
  );
}
